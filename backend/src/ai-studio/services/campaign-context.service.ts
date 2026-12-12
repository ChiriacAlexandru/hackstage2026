import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Database } from '../../database';
export const contextHash = (v: unknown): string =>
  createHash('sha256').update(stable(v)).digest('hex');
function stable(v: any): string {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  return (
    '{' +
    Object.keys(v)
      .sort()
      .map((k) => JSON.stringify(k) + ':' + stable(v[k]))
      .join(',') +
    '}'
  );
}
@Injectable()
export class CampaignContextService {
  constructor(private readonly db: Database) {}
  async build(
    brandId: string,
    campaignId: string,
    productId: string,
    collaborationId?: string | null,
  ) {
    const { rows } = await this.db.query(
      `SELECT c.*,p.name product_name,p.category,p.price,p.url,p.image_url,p.description product_description,p.key_benefits,p.target_audience product_audience,
   b.company_name,b.industry,b.description brand_description,b.tone brand_tone,b.target_audience brand_audience
   FROM campaigns c JOIN products p ON p.id=c.product_id AND p.brand_id=c.brand_id JOIN brand_profiles b ON b.user_id=c.brand_id
   WHERE c.id=$1 AND c.product_id=$2 AND c.brand_id=$3`,
      [campaignId, productId, brandId],
    );
    const c = rows[0];
    if (!c) throw new NotFoundException('Campania sau produsul nu a fost găsit.');
    const base = {
      brand: {
        name: c.company_name,
        industry: c.industry,
        description: c.brand_description,
        tone: c.brand_tone,
        targetAudience: c.brand_audience,
      },
      product: {
        name: c.product_name,
        category: c.category,
        price: Number(c.price),
        currency: 'RON',
        url: c.url,
        imageUrl: c.image_url,
        description: c.product_description,
        keyBenefits: c.key_benefits,
        targetAudience: c.product_audience,
      },
      campaign: {
        name: c.name,
        objective: c.objective,
        type: c.type,
        brief: c.brief,
        targetAudience: c.target_audience,
        channels: c.channels,
        deliverables: c.deliverables,
        language: c.language,
        durationSeconds: c.duration_seconds,
        aspectRatio: c.aspect_ratio,
        tone: c.tone,
        visualStyle: c.visual_style,
        callToAction: c.call_to_action,
        requirements: c.requirements,
        restrictions: c.restrictions,
        startDate: c.start_date.toISOString().slice(0, 10),
        endDate: c.end_date.toISOString().slice(0, 10),
      },
    };
    let influencer: any = null;
    let collaboration: any = null;
    if (collaborationId) {
      const res = await this.db.query(
        `SELECT co.*,u.display_name,cp.category,cp.restrictions,l.status license_status,l.scope_hash,l.image_consent,l.voice_consent,l.terms_consent FROM collaborations co
    JOIN users u ON u.id=co.influencer_id JOIN creator_profiles cp ON cp.user_id=u.id LEFT JOIN ai_licenses l ON l.collaboration_id=co.id WHERE co.id=$1 AND co.campaign_id=$2`,
        [collaborationId, campaignId],
      );
      collaboration = res.rows[0];
      if (!collaboration) throw new BadRequestException('Colaborarea nu aparține campaniei.');
      // Personal creative data is withheld until this collaboration's consent is valid.
      const now = new Date().toISOString().slice(0, 10);
      const restricted =
        collaboration.restrictions.categories.some(
          (v: string) => v.toLowerCase() === c.category.toLowerCase(),
        ) ||
        collaboration.restrictions.brands.some(
          (v: string) => v.toLowerCase() === c.company_name.toLowerCase(),
        );
      if (
        collaboration.decision === 'accepted' &&
        collaboration.status !== 'cancelled' &&
        c.status === 'active' &&
        base.campaign.startDate <= now &&
        base.campaign.endDate >= now &&
        !restricted &&
        collaboration.type === 'ai_ad' &&
        collaboration.license_status === 'active' &&
        collaboration.scope_hash === contextHash(base) &&
        collaboration.image_consent &&
        collaboration.voice_consent &&
        collaboration.terms_consent
      )
        influencer = {
          name: collaboration.display_name,
          niche: collaboration.category,
          restrictions: collaboration.restrictions,
        };
    }
    return {
      context: { ...base, influencer },
      hash: contextHash({ ...base, influencer }),
      scope: base,
      scopeHash: contextHash(base),
      campaign: c,
      collaboration,
    };
  }
}
