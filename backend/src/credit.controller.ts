import { BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, Post, Req, UseGuards } from '@nestjs/common';
import { IsIn, IsUUID } from 'class-validator';
import type { Request } from 'express';
import { AuthGuard, Roles } from './auth.guard';
import type { AuthUser } from './auth.service';
import { Database } from './database';

const packs = [
  {id:'pack-s',name:'Starter',credits:50,bonus:0,priceRon:249,description:'50 de credite pentru testare.'},
  {id:'pack-m',name:'Growth',credits:150,bonus:20,priceRon:690,description:'Include 20 de credite bonus.'},
  {id:'pack-l',name:'Scale',credits:400,bonus:80,priceRon:1690,description:'Include 80 de credite bonus.'},
];
class Purchase {
  @IsIn(packs.map(pack=>pack.id)) packId!: string;
  @IsUUID('4') requestId!: string;
}
type Session = Request & {user: AuthUser};

@Controller('brand/credits')
@UseGuards(AuthGuard)
@Roles('brand')
export class CreditController {
  constructor(private readonly db: Database) {}

  @Get()
  async list(@Req() req: Session) {
    const {rows:[data]} = await this.db.query(`SELECT
      coalesce((SELECT balance FROM credit_wallets WHERE brand_id=$1),0) AS balance,
      ARRAY(SELECT json_build_object('id',id::text,'date',created_at,'description',description,
        'kind','purchase','delta',delta,'balanceAfter',balance_after)
        FROM credit_transactions WHERE brand_id=$1 ORDER BY id DESC LIMIT 50) AS ledger`, [req.user.id]);
    return {...data,packs,simulationEnabled:process.env.NODE_ENV==='development',costs:[],monthlyIncluded:0,usedThisMonth:0};
  }

  @Post('purchase')
  async purchase(@Req() req: Session,@Body() dto:Purchase) {
    if (process.env.NODE_ENV!=='development') throw new ForbiddenException('Încărcarea de test este disponibilă în modul development.');
    const pack = packs.find(p=>p.id===dto.packId);
    if (!pack) throw new BadRequestException('Pachet necunoscut.');
    const brand = req.user.id;
    const tx = await this.db.connect();
    try {
      await tx.query('BEGIN');
      await tx.query('INSERT INTO credit_wallets(brand_id) VALUES($1) ON CONFLICT DO NOTHING',[brand]);
      await tx.query('SELECT 1 FROM credit_wallets WHERE brand_id=$1 FOR UPDATE',[brand]);
      const {rows:[existing]} = await tx.query('SELECT pack_id FROM credit_transactions WHERE brand_id=$1 AND request_id=$2',[brand,dto.requestId]);
      if (existing && existing.pack_id!==pack.id) throw new ConflictException('Identificatorul a fost folosit pentru alt pachet.');
      if (!existing) {
        const delta = pack.credits+pack.bonus;
        const {rows:[wallet]} = await tx.query('UPDATE credit_wallets SET balance=balance+$2 WHERE brand_id=$1 RETURNING balance',[brand,delta]);
        const {rows:[transaction]} = await tx.query(`INSERT INTO credit_transactions(brand_id,request_id,pack_id,description,delta,balance_after)
          VALUES($1,$2,$3,$4,$5,$6) RETURNING id`,[brand,dto.requestId,pack.id,'Încărcare de test · '+pack.name,delta,wallet.balance]);
        await tx.query(`INSERT INTO billing_documents(transaction_id,recipient,reference_price_bani)
          SELECT $2, jsonb_build_object('company',coalesce(b.company,p.company_name),
            'taxId',b.tax_id,'address',b.address,'email',b.email), $3
          FROM brand_profiles p LEFT JOIN billing_profiles b ON b.brand_id=p.user_id WHERE p.user_id=$1`,
          [brand,transaction.id,pack.priceRon*100]);
      }
      await tx.query('COMMIT');
    } catch (error) {
      await tx.query('ROLLBACK');
      throw error;
    } finally {tx.release();}
    return this.list(req);
  }
}
