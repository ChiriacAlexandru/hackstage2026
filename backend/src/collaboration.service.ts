import { BusinessService } from './business/business.service';
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { AuthUser } from './auth.service';
import { Database } from './database';
import { OfferDto, DecisionDto } from './collaboration.dto';

const rules = {
  accept: { role:'creator', from:['invited'], to:'in_progress' },
  decline: { role:'creator', from:['invited'], to:'declined' },
  cancel: { role:'brand', from:['invited'], to:'cancelled' },
  submit: { role:'creator', from:['in_progress','revision'], to:'in_review' },
  revise: { role:'brand', from:['in_review'], to:'revision' },
  approve: { role:'brand', from:['in_review'], to:'completed' },
};

@Injectable()
export class CollaborationService {
  constructor(private readonly db: Database, private readonly business: BusinessService) {}

  async creators() {
    return (await this.db.query(`SELECT u.id, u.display_name AS name, p.username
      FROM creator_profiles p JOIN users u ON u.id=p.user_id
      WHERE u.email_verified_at IS NOT NULL ORDER BY p.username`)).rows;
  }

  async list(user: AuthUser) {
    return (await this.db.query(`SELECT o.id, c.id AS "campaignId", c.name AS campaign,
      b.company_name AS brand, p.username AS creator, o.service, o.platform,
      o.fee::float8 AS fee, to_char(o.deadline,'YYYY-MM-DD') AS deadline,
      o.brief, o.status, o.delivery, o.feedback
      FROM collaborations o JOIN campaigns c ON c.id=o.campaign_id
      JOIN brand_profiles b ON b.user_id=c.brand_id
      JOIN creator_profiles p ON p.user_id=o.influencer_id
      WHERE ${user.role === 'brand' ? 'c.brand_id' : 'o.influencer_id'}=$1
      ORDER BY o.updated_at DESC, o.id`, [user.id])).rows;
  }

  async offer(brand: string, dto: OfferDto) {
    const tx = await this.db.connect();
    try {
      await tx.query('BEGIN');
      // Serialize offers against the same budget, including simultaneous requests.
      const {rows:[campaign]} = await tx.query(`SELECT status, type, channels,
        to_char(start_date,'YYYY-MM-DD') AS start, to_char(end_date,'YYYY-MM-DD') AS finish,
        to_char(now() AT TIME ZONE 'Europe/Bucharest','YYYY-MM-DD') AS today
        FROM campaigns WHERE id=$1 AND brand_id=$2 FOR UPDATE`, [dto.campaignId, brand]);
      if (!campaign) throw new NotFoundException('Campania nu există.');
      if (campaign.status !== 'active' || campaign.type === 'ai_ads')
        throw new ConflictException('Alege o campanie activă, clasică sau hibridă.');
      if (!campaign.channels.includes(dto.platform) || dto.deadline < campaign.today ||
          dto.deadline < campaign.start || dto.deadline > campaign.finish)
        throw new BadRequestException('Verifică platforma și termenul de livrare. Termenul trebuie să fie în perioada campaniei și să nu fi trecut.');
      const creator = await tx.query(`SELECT 1 FROM creator_profiles p JOIN users u ON u.id=p.user_id
        WHERE u.id=$1 AND u.email_verified_at IS NOT NULL`, [dto.creatorId]);
      if (!creator.rowCount) throw new NotFoundException('Creatorul nu este disponibil.');
      const {rows:[summary]} = await tx.query(`SELECT
        coalesce(sum(fee),0) + $2::numeric <= (SELECT budget FROM campaigns WHERE id=$1) AS fits,
        EXISTS(SELECT 1 FROM collaborations existing WHERE existing.campaign_id=$1 AND existing.influencer_id=$3) AS duplicate
        FROM collaborations WHERE campaign_id=$1 AND status NOT IN ('cancelled','declined')`,
        [dto.campaignId, dto.fee, dto.creatorId]);
      if (summary.duplicate) throw new ConflictException('Ai deja o colaborare deschisă cu acest creator în campanie.');
      if (!summary.fits) throw new ConflictException('Oferta depășește bugetul rămas al campaniei.');
      const id = randomUUID();
      await tx.query(`INSERT INTO collaborations(id,campaign_id,influencer_id,service,platform,fee,deadline,brief,type)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,'classic')`,
        [id,dto.campaignId,dto.creatorId,dto.service,dto.platform,dto.fee,dto.deadline,dto.brief]);
      await tx.query('COMMIT');
      return {id};
    } catch (error) {
      await tx.query('ROLLBACK');
      throw error;
    } finally { tx.release(); }
  }

  async decide(user: AuthUser, id: string, dto: DecisionDto) {
    if (dto.action === 'accept' || dto.action === 'decline') {
      if (user.role !== 'creator') throw new ForbiddenException();
      await this.business.respond(user.id, id, dto.action === 'accept' ? 'accepted' : 'declined', '');
      return {id, status: dto.action === 'accept' ? 'in_progress' : 'cancelled'};
    }
    const rule = rules[dto.action];
    if (user.role !== rule.role) throw new ForbiddenException();
    const owner = user.role === 'brand' ? 'c.brand_id' : 'o.influencer_id';
    const result = await this.db.query(`UPDATE collaborations o SET status=$3, decision=CASE WHEN $3='in_progress' AND o.status='invited' THEN 'accepted' WHEN $3='declined' THEN 'declined' ELSE o.decision END, accepted_at=CASE WHEN $3='in_progress' AND o.status='invited' THEN now() ELSE o.accepted_at END, updated_at=now(),
        delivery=coalesce($5, o.delivery), feedback=coalesce($6, o.feedback)
      FROM campaigns c WHERE c.id=o.campaign_id AND o.id=$1 AND ${owner}=$2
      AND o.status=ANY($4::text[]) RETURNING o.id, o.status`,
      [id, user.id, rule.to, rule.from, dto.action==='submit' ? dto.delivery : null,
       dto.action==='revise' ? dto.feedback : null]);
    if (result.rowCount) return result.rows[0];
    const found = await this.db.query(`SELECT 1 FROM collaborations o JOIN campaigns c ON c.id=o.campaign_id
      WHERE o.id=$1 AND ${owner}=$2`, [id,user.id]);
    if (!found.rowCount) throw new NotFoundException('Colaborarea nu există.');
    throw new ConflictException('Starea s-a schimbat. Actualizează lista.');
  }
}
