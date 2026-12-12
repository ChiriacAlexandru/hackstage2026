import { BadRequestException, Body, ConflictException, Controller, Get, Header, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsBoolean, IsEmail, IsIn, IsInt, IsOptional, IsString, IsUrl, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { Transform } from 'class-transformer';
import sharp from 'sharp';
import { AuthGuard, Roles } from './auth.guard';
import { AuthUser } from './auth.service';
import { Database } from './database';

const trim = Transform(({ value }) => typeof value === 'string' ? value.trim() : value);
class Picture {
  // Omitted keeps the current picture. Null explicitly removes it.
  @IsOptional() @IsString() @MaxLength(2800000) avatar?: string | null;
}

class CreatorUpdate extends Picture {
  @trim @IsString() @MinLength(2) @MaxLength(160) displayName!: string;
  @Matches(/^[a-z0-9._]{3,24}$/) username!: string;
  @IsIn(['instagram','facebook','youtube','tiktok','linkedin','twitch']) mainPlatform!: string;
  @trim @IsString() @MaxLength(280) bio!: string;
  @trim @IsString() @MaxLength(120) location!: string;
  @trim @IsString() @MaxLength(200) languages!: string;
  @ArrayMinSize(1) @ArrayMaxSize(12) @ArrayUnique()
  @IsIn(['beauty','fashion','fitness','food','travel','tech','gaming','parenting','finance','lifestyle','music','education'], {each:true})
  categories!: string[];
  @IsInt() @Min(5) @Max(200) messagePriceCredits!: number;
  @IsBoolean() published!: boolean;
}

class BrandUpdate extends Picture {
  @trim @IsString() @MinLength(2) @MaxLength(160) name!: string;
  @trim @IsString() @MinLength(2) @MaxLength(160) contactName!: string;
  @trim @IsString() @MinLength(1) @MaxLength(100) industry!: string;
  @trim @IsEmail() @MaxLength(254) contactEmail!: string;
  @trim @ValidateIf((_,v)=>v!=='') @IsUrl({protocols:['http','https'],require_protocol:true}) @MaxLength(500) website!: string;
  @trim @IsString() @MaxLength(50) cui!: string;
  @trim @IsString() @MaxLength(80) regCom!: string;
  @trim @IsString() @MaxLength(300) address!: string;
  @trim @IsString() @MaxLength(1500) description!: string;
  @trim @IsString() @MaxLength(200) tone!: string;
  @trim @IsString() @MaxLength(500) targetAudience!: string;
  @IsBoolean() notifyApprovals!: boolean;
  @IsBoolean() notifyMessages!: boolean;
  @IsBoolean() notifyBudget!: boolean;
}

async function picture(value: Picture['avatar']) {
  if (value == null) return null;
  try {
    const prefix = /^data:image\/(png|jpeg);base64,/.exec(value);
    if (!prefix) throw Error();
    const image = sharp(Buffer.from(value.slice(prefix[0].length),'base64'), {limitInputPixels: 25000000});
    if ((await image.metadata()).format !== prefix[1]) throw Error();
    return await image.rotate().resize(512,512,{fit:'inside',withoutEnlargement:true}).webp({quality:82}).toBuffer();
  } catch {
    throw new BadRequestException('Imagine invalidă. Alege un JPG sau PNG de maximum 2 MB și 25 megapixeli.');
  }
}

@Controller('profiles')
export class ProfileController {
  constructor(private readonly db: Database) {}

  @Get('public/:username') @Header('Cache-Control','no-store')
  async publicProfile(@Param('username') username: string) {
    const {rows} = await this.db.query(`
      SELECT u.display_name AS "displayName", c.username, c.main_platform AS "mainPlatform",
        u.bio, u.location, u.profile_details->'categories' AS categories,
        u.profile_details->>'languages' AS languages, u.avatar_webp,
        COALESCE((SELECT jsonb_agg(i.data ORDER BY i.id) FROM catalog_items i
          WHERE i.owner_id=u.id AND i.kind='services' AND i.data->>'active'='true'), '[]') AS services
      FROM creator_profiles c JOIN users u ON u.id=c.user_id
      WHERE c.username=$1 AND c.published AND u.email_verified_at IS NOT NULL`, [username]);
    if (!rows[0]) throw new NotFoundException();
    const {avatar_webp, ...profile} = rows[0];
    return {...profile, avatar: avatar_webp ? 'data:image/webp;base64,'+avatar_webp.toString('base64') : null};
  }

  @Post('creator') @UseGuards(AuthGuard) @Roles('creator')
  async creator(@Req() req: {user: AuthUser}, @Body() input: CreatorUpdate) {
    const {username,displayName,mainPlatform,published,location,bio,avatar,...details}=input;
    const bytes=await picture(avatar);
    try {
      const result=await this.db.query(`
        WITH updated AS (
          UPDATE creator_profiles SET username=$2, main_platform=$3, category=$4, published=$5
          WHERE user_id=$1 RETURNING user_id
        )
        UPDATE users SET display_name=$6, location=$7, bio=$8, profile_details=$9,
          avatar_webp=CASE WHEN $10 THEN $11 ELSE avatar_webp END, updated_at=now()
        WHERE id IN (SELECT user_id FROM updated)`,
        [req.user.id,username,mainPlatform,details.categories[0],published,displayName,location,bio,details,avatar!==undefined,bytes]);
      if (!result.rowCount) throw new NotFoundException();
      return {ok:true};
    } catch (e:any) {
      if (e.code==='23505') throw new ConflictException('Numele de utilizator este deja folosit.');
      throw e;
    }
  }

  @Post('brand') @UseGuards(AuthGuard) @Roles('brand')
  async brand(@Req() req: {user: AuthUser}, @Body() input: BrandUpdate) {
    const {name,industry,website,contactName,avatar,...details}=input;
    const result=await this.db.query(`
      WITH updated AS (
        UPDATE brand_profiles SET company_name=$2,industry=$3,website=$4,contact_name=$5, description=$9,tone=$10,target_audience=$11,settings=$6
        WHERE user_id=$1 RETURNING user_id
      )
      UPDATE users SET display_name=$2, profile_details=$6,
        avatar_webp=CASE WHEN $7 THEN $8 ELSE avatar_webp END, updated_at=now()
      WHERE id IN (SELECT user_id FROM updated)`,
      [req.user.id,name,industry,website,contactName,details,avatar!==undefined,await picture(avatar),details.description,details.tone,details.targetAudience]);
    if (!result.rowCount) throw new NotFoundException();
    return {ok:true};
  }
}
