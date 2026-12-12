import { ConflictException, Injectable, ServiceUnavailableException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from './database';
import { MailService } from './mail';
import { digest, token, hashPassword, verifyPassword } from './security';
import { BrandDto, CreatorDto, LoginDto } from './dto';
export interface AuthUser { id:string; email:string; role:'brand'|'creator'; displayName:string; emailVerified:boolean; }
@Injectable()
export class AuthService {
 constructor(private readonly db:Database, private readonly mail:MailService) {}
 private user(row:any):AuthUser { return {id:row.id,email:row.email,role:row.role,displayName:row.display_name,emailVerified:!!row.email_verified_at}; }
 async register(input:BrandDto|CreatorDto,role:'brand'|'creator') {
  const c=await this.db.connect(); const id=randomUUID(); const hash=await hashPassword(input.password);
  try {
   await c.query('BEGIN');
   await c.query('INSERT INTO users(id,email,password_hash,role,display_name) VALUES($1,$2,$3,$4,$5)',[id,input.email.trim().toLowerCase(),hash,role,role==='brand'?(input as BrandDto).companyName:(input as CreatorDto).displayName]);
   if(role==='brand') { const b=input as BrandDto; await c.query('INSERT INTO brand_profiles(user_id,company_name,contact_name,industry,website,marketing_consent) VALUES($1,$2,$3,$4,$5,$6)',[id,b.companyName,b.contactName,b.industry,b.website||null,b.marketing||false]); }
   else { const v=input as CreatorDto; await c.query('INSERT INTO creator_profiles(user_id,username,main_platform,category) VALUES($1,$2,$3,$4)',[id,v.username,v.mainPlatform,v.category]); }
   await c.query('COMMIT');
  } catch(e:any) { await c.query('ROLLBACK'); if(e.code==='23505') throw new ConflictException({message:'Emailul sau numele de utilizator este deja folosit.',fieldErrors:e.constraint?.includes('username')?{username:'Deja folosit.'}:{email:'Există deja un cont cu acest email.'}}); throw e; } finally { c.release(); }
  // Account remains recoverable through resend even if the email provider is unavailable.
  let emailSent=true; try { await this.sendToken(id,input.email,'verify'); } catch { emailSent=false; }
  return {userId:id,accountType:role,demo:false,emailSent,requiresVerification:true};
 }
 async login(input:LoginDto) {
  const {rows}=await this.db.query('SELECT * FROM users WHERE email=$1',[input.email.trim().toLowerCase()]);
  const row=rows[0]; const fallback='00000000000000000000000000000000:'+ '00'.repeat(64);
  const valid=await verifyPassword(input.password,row?.password_hash||fallback);
  if(!row||!valid) throw new UnauthorizedException('Email sau parolă incorecte.');
  if(!row.email_verified_at) throw new UnauthorizedException('Confirmă adresa de email înainte de autentificare.');
  const raw=token(); const seconds=input.remember?30*86400:12*3600;
  await this.db.query("INSERT INTO auth_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+$3 * interval '1 second')",[digest(raw),row.id,seconds]);
  return {raw,seconds,user:this.user(row)};
 }
 async authenticate(raw?:string) {
  if(!raw) throw new UnauthorizedException();
  const {rows}=await this.db.query(`
   SELECT u.id, u.email, u.role, u.display_name, u.email_verified_at, u.avatar_webp, u.profile_details, u.bio, u.location, c.published,
          CASE WHEN u.role='creator' THEN json_build_object(
            'role', u.role, 'username', c.username, 'mainPlatform', c.main_platform, 'category', c.category)
          ELSE json_build_object(
            'role', u.role, 'companyName', b.company_name, 'contactName', b.contact_name,
            'industry', b.industry, 'website', b.website)
          END AS profile
   FROM auth_sessions s
   JOIN users u ON u.id=s.user_id
   LEFT JOIN creator_profiles c ON c.user_id=u.id AND u.role='creator'
   LEFT JOIN brand_profiles b ON b.user_id=u.id AND u.role='brand'
   WHERE s.token_hash=$1 AND s.expires_at>now()
  `,[digest(raw)]);
  if(!rows[0]) throw new UnauthorizedException();
  const row=rows[0];
  return {...this.user(row),profile:row.profile,
    avatar:row.avatar_webp ? 'data:image/webp;base64,'+row.avatar_webp.toString('base64') : undefined,
    details:row.role==='creator'
      ? {...row.profile_details, bio:row.bio, location:row.location, published:row.published}
      : row.profile_details
  };
 }
 async logout(raw?:string) { if(raw) await this.db.query('DELETE FROM auth_sessions WHERE token_hash=$1',[digest(raw)]); }
 private async sendToken(id:string,email:string,purpose:'verify'|'reset') {
  const raw=token();
  await this.db.query("INSERT INTO auth_tokens(token_hash,user_id,purpose,expires_at) VALUES($1,$2,$3,now()+$4 * interval '1 hour') ON CONFLICT(user_id,purpose) DO UPDATE SET token_hash=excluded.token_hash,expires_at=excluded.expires_at",[digest(raw),id,purpose,purpose==='verify'?24:1]);
  await this.mail.send(email,purpose,raw);
 }
 async requestToken(email:string,purpose:'verify'|'reset') {
  const {rows}=await this.db.query('SELECT id,email,email_verified_at FROM users WHERE email=$1',[email.trim().toLowerCase()]);
  if(rows[0]&&(purpose==='reset'||!rows[0].email_verified_at)) {
   try { await this.sendToken(rows[0].id,rows[0].email,purpose); } catch { throw new ServiceUnavailableException('Trimiterea emailului este indisponibilă temporar.'); }
  }
  return {message:'Dacă adresa este eligibilă, vei primi un email cu instrucțiuni.'};
 }
 async consume(raw:string,purpose:'verify'|'reset',password?:string) {
  const hash=password?await hashPassword(password):null; const c=await this.db.connect();
  try {
   await c.query('BEGIN');
   const {rows}=await c.query('SELECT user_id FROM auth_tokens WHERE token_hash=$1 AND purpose=$2 AND expires_at>now() FOR UPDATE',[digest(raw),purpose]);
   if(!rows[0]) throw new BadRequestException('Link invalid sau expirat.');
   const id=rows[0].user_id;
   if(purpose==='verify') await c.query('UPDATE users SET email_verified_at=now(),updated_at=now() WHERE id=$1',[id]);
   else { await c.query('UPDATE users SET password_hash=$1,updated_at=now() WHERE id=$2',[hash,id]); await c.query('DELETE FROM auth_sessions WHERE user_id=$1',[id]); }
   await c.query('DELETE FROM auth_tokens WHERE token_hash=$1',[digest(raw)]); await c.query('COMMIT');
   return {message:purpose==='verify'?'Email confirmat. Te poți autentifica.':'Parola a fost actualizată.'};
  } catch(e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
 }
 async usernameAvailable(username:string) { if(!/^[a-z0-9._]{3,24}$/.test(username)) return {available:false}; const {rowCount}=await this.db.query('SELECT 1 FROM creator_profiles WHERE username=$1',[username]); return {available:!rowCount}; }
}
