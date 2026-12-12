import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { Transform } from 'class-transformer';
import type { Request } from 'express';
import { AuthGuard, Roles } from './auth.guard';
import type { AuthUser } from './auth.service';
import { Database } from './database';

const trim = ({value}: {value: unknown}) => typeof value === 'string' ? value.trim() : value;
class BillingProfile {
  @Transform(trim) @IsString() @Length(2,160) company!: string;
  @Transform(trim) @IsString() @Length(2,40) taxId!: string;
  @Transform(trim) @IsString() @Length(5,500) address!: string;
  @Transform(trim) @IsEmail() @MaxLength(254) email!: string;
}
type Session = Request & {user: AuthUser};

@Controller('brand/billing')
@UseGuards(AuthGuard)
@Roles('brand')
export class BillingController {
  constructor(private readonly db: Database) {}

  @Get()
  async list(@Req() req: Session) {
    const {rows:[data]} = await this.db.query(`SELECT
      json_build_object('company',coalesce(b.company,p.company_name),'taxId',coalesce(b.tax_id,''),
        'address',coalesce(b.address,''),'email',coalesce(b.email,'')) AS profile,
      ARRAY(SELECT json_build_object('id',t.id::text,'date',t.created_at,'description',t.description,
        'credits',t.delta,'recipient',d.recipient,'referencePrice',d.reference_price_bani/100.0)
        FROM credit_transactions t JOIN billing_documents d ON d.transaction_id=t.id
        WHERE t.brand_id=p.user_id ORDER BY t.id DESC) AS documents
      FROM brand_profiles p LEFT JOIN billing_profiles b ON b.brand_id=p.user_id WHERE p.user_id=$1`,
    [req.user.id]);
    return data;
  }

  @Put('profile')
  async save(@Req() req: Session, @Body() dto: BillingProfile) {
    await this.db.query(`INSERT INTO billing_profiles(brand_id,company,tax_id,address,email) VALUES($1,$2,$3,$4,$5)
      ON CONFLICT(brand_id) DO UPDATE SET company=excluded.company,tax_id=excluded.tax_id,
      address=excluded.address,email=excluded.email`, [req.user.id,dto.company,dto.taxId,dto.address,dto.email]);
    return dto;
  }
}
