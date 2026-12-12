import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Database } from '../../database';
import { MistralSpeechProvider } from '../providers/mistral-speech.provider';
import { canonicalize } from '../schemas/advertisement-script.schema';
import { CampaignContextService, contextHash } from './campaign-context.service';
import { PromptManagementService } from './prompt-management.service';
@Injectable()
export class VideoEligibilityService {
  constructor(
    private readonly db: Database,
    private readonly context: CampaignContextService,
    private readonly prompts: PromptManagementService,
    private readonly speech: MistralSpeechProvider,
  ) {}
  async check(brandId: string, scriptId: string, collaborationId?: string, version?: number) {
    const row = await this.prompts.owned(brandId, scriptId);
    if (version !== undefined && row.current_version !== version)
      throw new ConflictException('Versiunea scenariului s-a modificat.');
    const ctx = await this.prompts.refreshStatus(row);
    let approvalRequested = false;
    const no = (reason: string, message: string) => ({
      allowed: false,
      reason,
      message,
      collaborationId: collaborationId || null,
      influencerId: null as string | null,
      approvalRequested,
    });
    if (!row.current_content || !['READY', 'EDITED'].includes(row.status))
      return no(
        row.status === 'OUTDATED' ? 'SCRIPT_OUTDATED' : 'SCRIPT_NOT_READY',
        row.status === 'OUTDATED'
          ? 'Scenariul trebuie actualizat.'
          : 'Scenariul trebuie generat și salvat.',
      );
    if (!collaborationId)
      return no('INFLUENCER_NOT_SELECTED', 'Selectează un influencer pentru această reclamă.');
    if (row.collaboration_id && row.collaboration_id !== collaborationId)
      return no('COLLABORATION_MISMATCH', 'Scenariul aparține altei colaborări.');
    const { rows } = await this.db.query(
      `SELECT co.*,l.status license_status,l.image_consent,l.voice_consent,l.terms_consent,l.scope_hash,l.revoked_at,cp.restrictions,b.company_name,p.category,
        r.requested_at,a.decision AS script_decision,a.reason AS script_rejection_reason FROM collaborations co
   LEFT JOIN ai_licenses l ON l.collaboration_id=co.id JOIN campaigns c ON c.id=co.campaign_id JOIN products p ON p.id=c.product_id JOIN brand_profiles b ON b.user_id=c.brand_id JOIN creator_profiles cp ON cp.user_id=co.influencer_id
   LEFT JOIN ai_script_approval_requests r ON r.collaboration_id=co.id AND r.script_id=$4 AND r.version=$5
   LEFT JOIN ai_script_approvals a ON a.collaboration_id=co.id AND a.script_id=$4 AND a.version=$5 AND a.content_hash=$6
   WHERE co.id=$1 AND co.campaign_id=$2 AND c.brand_id=$3`,
      [collaborationId, row.campaign_id, brandId, scriptId, row.current_version, contextHash(row.current_content)],
    );
    const co = rows[0];
    if (!co) return no('COLLABORATION_MISMATCH', 'Colaborarea nu aparține campaniei.');
    if (co.type !== 'ai_ad' || ctx.campaign.type === 'classic')
      return no('AI_NOT_ALLOWED', 'Această colaborare nu permite generarea AI.');
    approvalRequested = Boolean(co.requested_at);
    if (co.decision === 'declined')
      return no('INFLUENCER_DECLINED', 'Creatorul a refuzat invitația pentru această campanie.');
    if (co.status === 'cancelled')
      return no('COLLABORATION_CANCELLED', 'Colaborarea a fost anulată.');
    const now = new Date().toISOString().slice(0, 10);
    if (ctx.context.campaign.endDate < now)
      return no('CONSENT_EXPIRED', 'Acordul influencerului a expirat.');
    if (ctx.campaign.status !== 'active')
      return no('CAMPAIGN_NOT_ACTIVE', 'Campania nu este activă.');
    if (co.decision !== 'accepted')
      return no('INFLUENCER_NOT_ACCEPTED', 'Creatorul nu a acceptat încă invitația.');
    if (ctx.context.campaign.startDate > now)
      return no('CAMPAIGN_NOT_STARTED', 'Perioada campaniei nu a început.');
    if (co.revoked_at || co.license_status === 'revoked')
      return no('CONSENT_REVOKED', 'Acordul influencerului a fost revocat.');
    if (
      co.license_status !== 'active' ||
      !co.image_consent ||
      !co.voice_consent ||
      !co.terms_consent
    )
      return no('CONSENT_REQUIRED', 'Acordul pentru imagine și voce este necesar.');
    if (co.scope_hash !== ctx.scopeHash)
      return no(
        'CONSENT_SCOPE_CHANGED',
        'Datele campaniei s-au modificat. Este necesar un acord nou.',
      );
    const blocked = [
      ...co.restrictions.categories.map((s: string) => s.toLowerCase()),
      ...co.restrictions.brands.map((s: string) => s.toLowerCase()),
    ];
    if (
      blocked.includes(co.category.toLowerCase()) ||
      blocked.includes(co.company_name.toLowerCase()) ||
      co.restrictions.keywords.some((w: string) =>
        JSON.stringify(row.current_content).toLowerCase().includes(w.toLowerCase()),
      )
    )
      return no('CREATOR_RESTRICTIONS', 'Conținutul încalcă restricțiile creatorului.');
    try {
      canonicalize(
        row.current_content,
        ctx.context.campaign.durationSeconds,
        ctx.context.campaign.language,
        ctx.context.campaign.aspectRatio,
        ctx.context.campaign.channels,
      );
    } catch {
      return no('SCRIPT_INVALID', 'Scenariul nu este valid.');
    }
    if (co.script_decision === 'reject')
      return {
        ...no('SCRIPT_APPROVAL_REJECTED', 'Creatorul a cerut o revizie a scenariului.'),
        rejectionReason: co.script_rejection_reason as string | null,
      };
    if (co.script_decision !== 'approve')
      return no(
        approvalRequested ? 'SCRIPT_APPROVAL_PENDING' : 'SCRIPT_APPROVAL_REQUIRED',
        approvalRequested
          ? 'Versiunea curentă a scenariului a fost trimisă creatorului.'
          : 'Creatorul trebuie să aprobe versiunea curentă a scenariului.',
      );
    return {
      allowed: true,
      reason: null,
      message: null,
      collaborationId,
      influencerId: co.influencer_id as string,
      approvalRequested,
    };
  }
  async requestApproval(brandId: string, scriptId: string, collaborationId: string, version: number) {
    const result = await this.check(brandId, scriptId, collaborationId, version);
    if (result.allowed || result.approvalRequested) return result;
    const requestable = ['INFLUENCER_NOT_ACCEPTED', 'CONSENT_REQUIRED', 'CONSENT_SCOPE_CHANGED', 'SCRIPT_APPROVAL_REQUIRED', 'CAMPAIGN_NOT_STARTED'];
    if (!result.reason || !requestable.includes(result.reason)) throw new ConflictException(result);
    const inserted = await this.db.query(
      `INSERT INTO ai_script_approval_requests(script_id,collaboration_id,version)
       SELECT s.id,co.id,s.current_version FROM ai_advertisement_scripts s
       JOIN collaborations co ON co.campaign_id=s.campaign_id AND co.id=$2
       JOIN campaigns c ON c.id=s.campaign_id
       WHERE s.id=$1 AND s.current_version=$3 AND s.brand_id=$4 AND s.status IN ('READY','EDITED')
         AND co.type='ai_ad' AND co.status<>'cancelled' AND co.decision<>'declined'
         AND c.status='active' AND c.end_date>=current_date
       ON CONFLICT DO NOTHING`,
      [scriptId, collaborationId, version, brandId],
    );
    const current = await this.check(brandId, scriptId, collaborationId, version);
    if (!inserted.rowCount && !current.approvalRequested && !current.allowed)
      throw new ConflictException(current);
    return current;
  }
  async generateAudio(brandId: string, id: string, collaborationId: string, version: number) {
    const row = await this.prompts.owned(brandId, id);
    if (row.current_version !== version)
      throw new ConflictException('Versiunea scenariului s-a modificat.');
    const result = await this.check(brandId, id, collaborationId, version);
    if (!result.allowed || !result.influencerId) throw new ForbiddenException(result);
    const audio = await this.speech.synthesize(result.influencerId, row.current_content.audioScript);
    const current = await this.check(brandId, id, collaborationId, version);
    if (!current.allowed || current.influencerId !== result.influencerId)
      throw new ForbiddenException(current);
    return audio;
  }
  async approvals(userId: string) {
    const { rows } = await this.db.query(
      `SELECT s.id,s.current_version,s.current_content,coalesce(r.requested_at,s.updated_at) AS submitted_at,s.brand_id,s.campaign_id,s.product_id,s.collaboration_id script_collaboration_id,s.campaign_context_hash,l.scope_hash,co.id collaboration_id,c.name,c.end_date,b.company_name,p.name product_name,l.id license_id FROM ai_advertisement_scripts s JOIN collaborations co ON co.campaign_id=s.campaign_id AND (s.collaboration_id IS NULL OR s.collaboration_id=co.id)
   JOIN campaigns c ON c.id=s.campaign_id JOIN products p ON p.id=s.product_id JOIN brand_profiles b ON b.user_id=s.brand_id JOIN ai_licenses l ON l.collaboration_id=co.id
   LEFT JOIN ai_script_approval_requests r ON r.script_id=s.id AND r.collaboration_id=co.id AND r.version=s.current_version
   WHERE co.influencer_id=$1 AND co.type='ai_ad' AND co.decision='accepted' AND co.status<>'cancelled' AND l.status='active'
   AND l.revoked_at IS NULL AND l.image_consent AND l.voice_consent AND l.terms_consent
   AND c.status='active' AND c.type<>'classic' AND c.start_date<=current_date AND c.end_date>=current_date AND s.status IN ('READY','EDITED')
   AND (c.auto_generate_script OR r.script_id IS NOT NULL)
   AND NOT EXISTS(SELECT 1 FROM ai_script_approvals a WHERE a.script_id=s.id AND a.collaboration_id=co.id AND a.version=s.current_version)`,
      [userId],
    );
    const current = [];
    for (const row of rows) {
      const ctx = await this.context.build(
        row.brand_id,
        row.campaign_id,
        row.product_id,
        row.script_collaboration_id,
      );
      if (ctx.hash === row.campaign_context_hash && ctx.scopeHash === row.scope_hash)
        current.push(row);
    }
    return current.map((r) => ({
      id: r.id + ':' + r.collaboration_id,
      scriptId: r.id,
      collaborationId: r.collaboration_id,
      version: r.current_version,
      brand: r.company_name,
      product: r.product_name,
      licenseId: r.license_id,
      format: r.current_content.aspectRatio,
      channel: r.current_content.platform,
      script: r.current_content.script,
      caption: r.current_content.summary,
      usesImage: true,
      usesVoice: true,
      submittedAt: r.submitted_at.toISOString(),
      expiresAt: r.end_date.toISOString(),
      duration: r.current_content.durationSeconds + 's',
      content: r.current_content,
    }));
  }
  async approve(
    userId: string,
    scriptId: string,
    collaborationId: string,
    version: number,
    decision = 'approve',
    reason?: string,
  ) {
    const r = (await this.approvals(userId)).find(
      (r) =>
        r.scriptId === scriptId && r.collaborationId === collaborationId && r.version === version,
    );
    if (!r) throw new NotFoundException('Versiunea nu mai este disponibilă pentru aprobare.');
    const result = await this.db.query(
      `INSERT INTO ai_script_approvals(script_id,collaboration_id,version,content_hash,approved_by,decision,reason)
       SELECT id,$2,current_version,$3,$4,$6,$7 FROM ai_advertisement_scripts
       WHERE id=$1 AND current_version=$5 AND status IN ('READY','EDITED')
       ON CONFLICT(script_id,collaboration_id) DO UPDATE SET version=excluded.version,
         content_hash=excluded.content_hash,approved_by=excluded.approved_by,approved_at=now(),
         decision=excluded.decision,reason=excluded.reason
       WHERE ai_script_approvals.version < excluded.version`,
      [
        scriptId,
        collaborationId,
        contextHash(r.content),
        userId,
        version,
        decision,
        reason || null,
      ],
    );
    if (!result.rowCount) throw new ConflictException('Scenariul s-a modificat.');
    return { ok: true };
  }
}
