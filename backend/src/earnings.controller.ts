import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard, Roles } from './auth.guard';
import type { AuthUser } from './auth.service';
import { Database } from './database';

@Controller('creator/earnings')
@UseGuards(AuthGuard)
@Roles('creator')
export class EarningsController {
  constructor(private readonly db: Database) {}

  @Get()
  async list(@Req() req: Request & {user: AuthUser}) {
    const {rows} = await this.db.query(`
      SELECT 'collaboration' AS kind, o.id, c.name AS title, b.company_name AS brand,
        o.service AS description, (o.fee*100)::bigint::text AS "amountBani",
        o.updated_at AS date, o.status
      FROM collaborations o JOIN campaigns c ON c.id=o.campaign_id
      JOIN brand_profiles b ON b.user_id=c.brand_id
      WHERE o.influencer_id=$1
      UNION ALL
      SELECT 'license', l.id, l.product, b.company_name, l.channel,
        (l.fee*100)::bigint::text, coalesce(l.ended_at,l.consent_at,l.created_at),
        CASE WHEN l.status IN ('accepted','pending') AND l.ends < (now() AT TIME ZONE 'Europe/Bucharest')::date THEN 'expired'
          WHEN l.status='accepted' AND l.starts <= (now() AT TIME ZONE 'Europe/Bucharest')::date THEN 'active'
          WHEN l.status='accepted' THEN 'scheduled' ELSE l.status END
      FROM licenses l JOIN brand_profiles b ON b.user_id=l.brand_id
      WHERE l.creator_id=$1
      ORDER BY date DESC,id`, [req.user.id]);
    return rows;
  }
}
