import { BadRequestException, Body, Controller, Delete, Get, Header, Param, Put, Query, Req, UseGuards } from '@nestjs/common';
import { IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, ArrayMaxSize, Matches, Max, MaxLength, Min } from 'class-validator';
import { Database } from './database';
import { AuthGuard, Roles } from './auth.guard';
import { AuthUser } from './auth.service';

type Session = {user: AuthUser};
class Item {
 @Matches(/^[a-zA-Z0-9_-]{1,80}$/) id!: string;
 @IsString() @Matches(/\S/) @MaxLength(160) name!: string;
 @IsString() @MaxLength(4000) description!: string;
 @IsNumber({maxDecimalPlaces:2}) @Min(0) @Max(10000000) price!: number;
 @IsBoolean() active!: boolean;
}
class Product extends Item {
 @IsString() @MaxLength(100) category!: string;
 @IsString() @MaxLength(100) sku!: string;
 @IsString() @MaxLength(500) @Matches(/^(?:https?:\/\/[^\s]+)?$/i) url!: string;
 @IsArray() @ArrayMaxSize(30) @IsString({each:true}) @MaxLength(250,{each:true}) keyBenefits!: string[];
 @IsString() @MaxLength(300) targetAudience!: string;
}
class Service extends Item {
 @IsIn(['classic','ai_license','message']) type!: string;
 @IsString() @MaxLength(100) unit!: string;
 @IsOptional() @IsInt() @Min(0) @Max(365) deliveryDays?: number;
}
const publicCreators = `
 SELECT c.user_id AS id,c.username,c.category,c.main_platform AS "mainPlatform",u.display_name AS "displayName",u.location,u.bio
 FROM creator_profiles c JOIN users u ON u.id=c.user_id
 WHERE c.published AND u.email_verified_at IS NOT NULL`;

@Controller()
export class CatalogController {
 constructor(private readonly db: Database) {}
 private async list(user: string, kind: string) {
   const {rows}=await this.db.query('SELECT data FROM catalog_items WHERE owner_id=$1 AND kind=$2 ORDER BY id',[user,kind]);
   return rows.map(row=>row.data);
 }
 private async save(user: string, kind: string, item: Item, id: string) {
   if (id!==item.id) throw new BadRequestException('Identificator invalid.');
   await this.db.query(`INSERT INTO catalog_items(owner_id,kind,id,data) VALUES($1,$2,$3,$4)
     ON CONFLICT(owner_id,kind,id) DO UPDATE SET data=excluded.data`,[user,kind,id,item]);
   return item;
 }
 private async remove(user: string, kind: string, id: string) {
   await this.db.query('DELETE FROM catalog_items WHERE owner_id=$1 AND kind=$2 AND id=$3',[user,kind,id]);
   return {ok:true};
 }
 @Get('legacy/brand/products') @UseGuards(AuthGuard) @Roles('brand') @Header('Cache-Control','private, no-store')
 products(@Req() r:Session) {return this.list(r.user.id,'products');}
 @Put('legacy/brand/products/:id') @UseGuards(AuthGuard) @Roles('brand')
 product(@Req() r:Session,@Param('id') id:string,@Body() item:Product) {return this.save(r.user.id,'products',item,id);}
 @Delete('legacy/brand/products/:id') @UseGuards(AuthGuard) @Roles('brand')
 deleteProduct(@Req() r:Session,@Param('id') id:string) {return this.remove(r.user.id,'products',id);}
 @Get('creator/services') @UseGuards(AuthGuard) @Roles('creator') @Header('Cache-Control','private, no-store')
 services(@Req() r:Session) {return this.list(r.user.id,'services');}
 @Put('creator/services/:id') @UseGuards(AuthGuard) @Roles('creator')
 service(@Req() r:Session,@Param('id') id:string,@Body() item:Service) {return this.save(r.user.id,'services',item,id);}
 @Delete('creator/services/:id') @UseGuards(AuthGuard) @Roles('creator')
 deleteService(@Req() r:Session,@Param('id') id:string) {return this.remove(r.user.id,'services',id);}

 @Get('marketplace/creators')
 async search(@Query('q') q:unknown,@Query('category') category:unknown,@Query('platform') platform:unknown,@Query('page') page:unknown) {
   const query=typeof q==='string'?q.trim().slice(0,120):'';
   const offset=typeof page==='string' && /^\d{1,4}$/.test(page)?Math.max(0,Number(page)-1)*24:0;
   const {rows}=await this.db.query(publicCreators+`
     AND ($1='' OR strpos(lower(concat_ws(' ',u.display_name,c.username,u.location,u.bio)),lower($1))>0)
     AND ($2='' OR c.category=$2 OR (u.profile_details->'categories') ? $2)
     AND ($3='' OR c.main_platform=$3)
     ORDER BY lower(u.display_name),c.username LIMIT 25 OFFSET $4`,
     [query,typeof category==='string'?category.slice(0,100):'',typeof platform==='string'?platform.slice(0,30):'',offset]);
   return {items:rows.slice(0,24),hasMore:rows.length>24};
 }
 @Get('marketplace/stats')
 async stats() {
   const {rows}=await this.db.query(`
     WITH creators AS (${publicCreators})
     SELECT count(*)::int AS creators, count(DISTINCT category)::int AS categories
     FROM creators`);
   return rows[0];
 }
 @Get('brand/favorites') @UseGuards(AuthGuard) @Roles('brand') @Header('Cache-Control','private, no-store')
 async favorites(@Req() r:Session) {
   const {rows}=await this.db.query(publicCreators+`
     AND EXISTS (SELECT 1 FROM creator_favorites f WHERE f.creator_id=c.user_id AND f.brand_id=$1)
     ORDER BY lower(u.display_name),c.username`,[r.user.id]);
   return rows;
 }
 @Put('brand/favorites/:username') @UseGuards(AuthGuard) @Roles('brand')
 async favorite(@Req() r:Session,@Param('username') username:string) {
   const {rowCount}=await this.db.query(`
     INSERT INTO creator_favorites(brand_id,creator_id)
     SELECT $1,c.user_id FROM creator_profiles c JOIN users u ON u.id=c.user_id
     WHERE c.username=$2 AND c.published AND u.email_verified_at IS NOT NULL
     ON CONFLICT DO NOTHING`,[r.user.id,username]);
   return {saved:!!rowCount};
 }
 @Delete('brand/favorites/:username') @UseGuards(AuthGuard) @Roles('brand')
 async unfavorite(@Req() r:Session,@Param('username') username:string) {
   await this.db.query(`DELETE FROM creator_favorites f USING creator_profiles c
     WHERE f.brand_id=$1 AND c.user_id=f.creator_id AND c.username=$2`,[r.user.id,username]);
   return {ok:true};
 }
}
