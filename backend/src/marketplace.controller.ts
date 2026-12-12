import {
 BadRequestException, Body, ConflictException, Controller, Delete, Get, NotFoundException,
 Param, ParseUUIDPipe, Patch, Post, Put, Query, Req, UseGuards
} from '@nestjs/common';
import { AuthGuard, Roles } from './auth.guard';
import { AuthUser } from './auth.service';
import { Database } from './database';
import { Listing, MarketQuery, Page, platforms, ProfilePatch, Social } from './marketplace.dto';

type Session = { user: AuthUser };

@Controller()
@UseGuards(AuthGuard)
export class MarketplaceController {
 constructor(private readonly db: Database) {}

 private async one(sql: string, values: unknown[]) {
  const { rows } = await this.db.query(sql, values);
  if (!rows.length) throw new NotFoundException();
  return rows[0];
 }

 @Get('creators')
 creators(@Query() page: Page) { return this.directory('creator', page); }

 @Get('brands')
 brands(@Query() page: Page) { return this.directory('brand', page); }

 private async directory(role: string, page: Page) {
  return (await this.db.query(`
   SELECT * FROM marketplace_profiles WHERE role=$1
   AND strpos(lower(concat_ws(' ', "displayName",username,location,bio)), lower($2))>0
   AND ($3::text IS NULL OR lower(coalesce(category,industry))=lower($3))
   ORDER BY "displayName",id LIMIT $4 OFFSET $5`,
   [role,page.q ?? '',page.category,page.limit,page.offset])).rows;
 }

 @Get('profiles/me')
 me(@Req() req: Session) { return this.profile(req.user.id); }

 @Get('profiles/:id')
 async profile(@Param('id',ParseUUIDPipe) id: string) {
  return this.one(`SELECT p.*, ARRAY(SELECT row_to_json(l) FROM marketplace_listings l
   WHERE l."ownerId"=p.id ORDER BY l."createdAt" DESC,l.id LIMIT 20) AS listings
   FROM marketplace_profiles p WHERE id=$1`, [id]);
 }

 @Patch('profiles/me')
 async edit(@Req() {user}: Session, @Body() data: ProfilePatch) {
  const brand = user.role === 'brand';
  if (brand ? data.username || data.category || data.mainPlatform : data.industry || data.website)
   throw new BadRequestException('Câmp incompatibil cu rolul contului.');
  const client = await this.db.connect();
  try {
   await client.query('BEGIN');
   await client.query(`UPDATE users SET display_name=coalesce($2,display_name),
    bio=coalesce($3,bio),location=coalesce($4,location),avatar_url=coalesce($5,avatar_url),
    updated_at=now() WHERE id=$1`,[user.id,data.displayName,data.bio,data.location,data.avatarUrl]);
   if (brand) {
    await client.query(`UPDATE brand_profiles SET company_name=coalesce($2,company_name),
     industry=coalesce($3,industry), website=coalesce($4,website) WHERE user_id=$1`,
     [user.id,data.displayName,data.industry,data.website]);
   } else {
    await client.query(`UPDATE creator_profiles SET username=coalesce($2,username),
     category=coalesce($3,category),main_platform=coalesce($4,main_platform) WHERE user_id=$1`,
     [user.id,data.username,data.category,data.mainPlatform]);
   }
   await client.query('COMMIT');
  } catch (error) {
   await client.query('ROLLBACK');
   if ((error as {code?: string}).code === '23505') throw new ConflictException('Username ocupat.');
   throw error;
  } finally { client.release(); }
  return this.profile(user.id);
 }

 @Put('profiles/me/socials/:platform')
 social(@Req() {user}: Session, @Param('platform') platform: string, @Body() data: Social) {
  if (!platforms.includes(platform)) throw new BadRequestException();
  const url = new URL(data.url);
  const domain = platform + '.com';
  if (url.protocol !== 'https:' || !(url.hostname === domain || url.hostname.endsWith('.'+domain)))
   throw new BadRequestException('Link invalid pentru platforma aleasă.');
  return this.one(`INSERT INTO social_accounts(user_id,platform,url) VALUES($1,$2,$3)
   ON CONFLICT(user_id,platform) DO UPDATE SET url=excluded.url RETURNING platform,url`,
   [user.id,platform,url.href]);
 }

 @Delete('profiles/me/socials/:platform')
 removeSocial(@Req() {user}: Session, @Param('platform') platform: string) {
  return this.one('DELETE FROM social_accounts WHERE user_id=$1 AND platform=$2 RETURNING platform',
   [user.id,platform]);
 }

 @Get('listings/mine')
 async mine(@Req() {user}: Session) {
  return (await this.db.query('SELECT * FROM marketplace_listings WHERE "ownerId"=$1 ORDER BY "createdAt" DESC',[user.id])).rows;
 }

 @Get('marketplace')
 async market(@Query() page: MarketQuery) {
  return (await this.db.query(`SELECT * FROM marketplace_listings
   WHERE ($1::text IS NULL OR kind=$1)
   AND strpos(lower(concat_ws(' ',title,description,"ownerName")),lower($2))>0
   AND ($3::text IS NULL OR lower(category)=lower($3))
   AND ($4::integer IS NULL OR "priceBani"<=$4)
   ORDER BY "createdAt" DESC,id LIMIT $5 OFFSET $6`,
   [page.kind,page.q ?? '',page.category,page.maxPriceBani,page.limit,page.offset])).rows;
 }

 @Get('marketplace/:id')
 listing(@Param('id',ParseUUIDPipe) id: string) {
  return this.one('SELECT * FROM marketplace_listings WHERE id=$1',[id]);
 }

 @Post('products')
 @Roles('brand')
 product(@Req() {user}: Session, @Body() input: Listing) {
  return this.publish(user.id,'product',input);
 }

 @Post('services')
 @Roles('creator')
 service(@Req() {user}: Session, @Body() input: Listing) {
  return this.publish(user.id,'service',input);
 }

 private async publish(owner: string, kind: string, data: Listing) {
  const row = await this.one(`INSERT INTO listings(owner_id,kind,title,description,category,price_bani,image_url)
   VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
   [owner,kind,data.title,data.description,data.category,data.priceBani,data.imageUrl]);
  return this.listing(row.id);
 }

 @Put('marketplace/:id')
 async replace(@Req() {user}: Session, @Param('id',ParseUUIDPipe) id: string, @Body() data: Listing) {
  await this.one(`UPDATE listings SET title=$3,description=$4,category=$5,price_bani=$6,image_url=$7
   WHERE id=$1 AND owner_id=$2 RETURNING id`,
   [id,user.id,data.title,data.description,data.category,data.priceBani,data.imageUrl]);
  return this.listing(id);
 }

 @Delete('marketplace/:id')
 remove(@Req() {user}: Session, @Param('id',ParseUUIDPipe) id: string) {
  return this.one('DELETE FROM listings WHERE id=$1 AND owner_id=$2 RETURNING id',[id,user.id]);
 }

 @Get('favorites')
 async favorites(@Req() {user}: Session) {
  return (await this.db.query(`SELECT to_jsonb(p) AS profile,to_jsonb(l) AS listing FROM favorites f
   LEFT JOIN marketplace_profiles p ON p.id=f.profile_id
   LEFT JOIN marketplace_listings l ON l.id=f.listing_id
   WHERE f.user_id=$1 ORDER BY f.created_at DESC`,[user.id])).rows;
 }

 private target(type: string) {
  if (type === 'profiles') return { column:'profile_id', table:'users' };
  if (type === 'listings') return { column:'listing_id', table:'listings' };
  throw new BadRequestException();
 }

 @Put('favorites/:type/:id')
 async save(@Req() {user}: Session, @Param('type') type: string, @Param('id',ParseUUIDPipe) id: string) {
  const {column,table} = this.target(type);
  if (type === 'profiles' && user.id === id.toLowerCase()) throw new BadRequestException();
  return this.one(`INSERT INTO favorites(user_id,${column}) SELECT $1,id FROM ${table} WHERE id=$2
   ON CONFLICT(user_id,${column}) DO UPDATE SET ${column}=excluded.${column}
   RETURNING ${column} AS id`,[user.id,id]);
 }

 @Delete('favorites/:type/:id')
 unsave(@Req() {user}: Session, @Param('type') type: string, @Param('id',ParseUUIDPipe) id: string) {
  const {column} = this.target(type);
  return this.one(`DELETE FROM favorites WHERE user_id=$1 AND ${column}=$2 RETURNING ${column} AS id`,
   [user.id,id]);
 }
}
