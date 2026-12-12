import { Controller, Get } from '@nestjs/common';
import { Database } from './database';

@Controller('directory')
export class DirectoryController {
 constructor(private readonly db: Database) {}

 @Get()
 async creators() {
  const { rows } = await this.db.query(`
   SELECT p.id,p.username,p."displayName",p.bio,p.location,p."avatarUrl",p.category,
    p."mainPlatform",p.socials,u.created_at AS "joinedAt",
    COALESCE((SELECT json_agg(json_build_object('id',id,'title',title,
      'description',description,'priceFrom',price_bani/100.0,'type','classic'))
      FROM listings WHERE owner_id=p.id AND kind='service'),'[]') AS services
   FROM marketplace_profiles p JOIN users u ON u.id=p.id
   WHERE u.role='creator' AND u.email_verified_at IS NOT NULL ORDER BY p.id`);
  const brands = await this.db.query("SELECT count(*)::int AS total FROM users WHERE role='brand' AND email_verified_at IS NOT NULL");
  return { creators: rows, brands: brands.rows[0].total };
 }
}
