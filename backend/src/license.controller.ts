import { BadRequestException, Body, ConflictException, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { IsBoolean, IsDateString, IsIn, IsNumber, IsString, IsUUID, Length, Matches, Max, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { randomUUID } from 'node:crypto';
import type { Request } from 'express';
import { AuthGuard, Roles } from './auth.guard';
import type { AuthUser } from './auth.service';
import { Database } from './database';

const trim = ({value}: {value: unknown}) => typeof value === 'string' ? value.trim() : value;
const today = "(now() AT TIME ZONE 'Europe/Bucharest')::date";
type Session = Request & {user: AuthUser};

class Offer {
  @IsUUID() creatorId!: string;
  @Transform(trim) @IsString() @Length(2,150) product!: string;
  @Transform(trim) @IsString() @Length(2,150) territory!: string;
  @IsIn(['Instagram','TikTok','YouTube','Facebook']) channel!: string;
  @IsBoolean() image!: boolean;
  @IsBoolean() voice!: boolean;
  @IsNumber({maxDecimalPlaces:2}) @Min(500) @Max(9999999999.99) fee!: number;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({strict:true}) starts!: string;
  @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({strict:true}) ends!: string;
}

class Decision {
  @IsIn(['accept','decline','revoke']) action!: string;
  @IsBoolean() image!: boolean;
  @IsBoolean() voice!: boolean;
  @IsBoolean() terms!: boolean;
}

@Controller('licenses')
@UseGuards(AuthGuard)
export class LicenseController {
  constructor(private readonly db: Database) {}

  @Get()
  async list(@Req() req: Session) {
    const owner = req.user.role === 'brand' ? 'l.brand_id' : 'l.creator_id';
    return (await this.db.query(`SELECT l.id, b.company_name AS brand, p.username AS creator,
      product, territory, channel, image, voice, fee::float8 AS fee, starts::text, ends::text,
      CASE WHEN status IN ('pending','accepted') AND ends < ${today} THEN 'expired'
        WHEN status='accepted' AND starts <= ${today} THEN 'active'
        WHEN status='accepted' THEN 'scheduled' ELSE status END AS status
      FROM licenses l JOIN brand_profiles b ON b.user_id=l.brand_id
      JOIN creator_profiles p ON p.user_id=l.creator_id
      WHERE ${owner}=$1 ORDER BY l.created_at DESC`, [req.user.id])).rows;
  }

  @Post()
  @Roles('brand')
  async offer(@Req() req: Session, @Body() dto: Offer) {
    if ((!dto.image && !dto.voice) || dto.starts < '0001-01-01' || dto.ends < dto.starts)
      throw new BadRequestException('Verifică perioada și selectează imaginea sau vocea.');
    const {rowCount} = await this.db.query(`INSERT INTO licenses
      (id,brand_id,creator_id,product,territory,channel,image,voice,fee,starts,ends)
      SELECT $1,$2,p.user_id,$4,$5,$6,$7,$8,$9,$10,$11
      FROM creator_profiles p JOIN users u ON u.id=p.user_id
      WHERE p.user_id=$3 AND u.email_verified_at IS NOT NULL AND $10::date >= ${today}`,
      [randomUUID(),req.user.id,dto.creatorId,dto.product,dto.territory,dto.channel,dto.image,dto.voice,dto.fee,dto.starts,dto.ends]);
    if (!rowCount) throw new BadRequestException('Alege un creator confirmat și o dată de început începând de azi.');
    return {ok:true};
  }

  @Patch(':id')
  @Roles('creator')
  async decide(@Req() req: Session, @Param('id', ParseUUIDPipe) id: string, @Body() dto: Decision) {
    const status = {accept:'accepted',decline:'declined',revoke:'revoked'}[dto.action];
    const {rowCount} = await this.db.query(`UPDATE licenses SET status=$3,
      consent_at=CASE WHEN $3='accepted' THEN now() ELSE consent_at END,
      ended_at=CASE WHEN $3='accepted' THEN NULL ELSE now() END
      WHERE id=$1 AND creator_id=$2 AND ends >= ${today} AND (
        ($3='accepted' AND status='pending' AND $6 AND image=$4 AND voice=$5)
        OR ($3='declined' AND status='pending')
        OR ($3='revoked' AND status='accepted'))`,
      [id,req.user.id,status,dto.image,dto.voice,dto.terms]);
    if (rowCount) return {ok:true};
    const owned = await this.db.query('SELECT 1 FROM licenses WHERE id=$1 AND creator_id=$2',[id,req.user.id]);
    if (!owned.rowCount) throw new NotFoundException();
    throw new ConflictException('Verifică acordul pentru toate drepturile și starea cererii.');
  }
}
