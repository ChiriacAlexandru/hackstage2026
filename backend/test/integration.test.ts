import 'dotenv/config';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { Pool } from 'pg';
import { randomUUID } from 'node:crypto';
test('real PostgreSQL HTTP authentication lifecycle', {skip:!process.env.TEST_DATABASE_URL, timeout:60000}, async()=>{
 const schema='test_'+randomUUID().replaceAll('-',''); const db=new Pool({connectionString:process.env.TEST_DATABASE_URL});
 await db.query(`CREATE SCHEMA ${schema}`);
 const url=new URL(process.env.TEST_DATABASE_URL!);url.searchParams.set('options',`-c search_path=${schema}`);
 const scoped=new Pool({connectionString:url.toString()});
 await scoped.query(await readFile('src/schema.sql','utf8'));
 for(const migration of ['002_ai_studio.sql','003_ai_integrity.sql','004_brand_context.sql'])await scoped.query(await readFile('src/migrations/'+migration,'utf8'));
 const child=spawn(process.execPath,['dist/main.js'],{env:{...process.env,DATABASE_URL:url.toString(),PORT:'3001',FRONTEND_URL:'http://localhost:5173',EMAIL_TRANSPORT:'file',NODE_ENV:'test'},stdio:'pipe'});
 let logs='';child.stdout.on('data',d=>logs+=d);child.stderr.on('data',d=>logs+=d);
 const request=async(path:string,data?:unknown,cookie?:string)=>{
  const res=await fetch('http://127.0.0.1:3001/api'+path,{method:data===undefined?'GET':'POST',headers:{'Content-Type':'application/json',Origin:'http://localhost:5173',...(cookie?{Cookie:cookie}:{})},...(data===undefined?{}:{body:JSON.stringify(data)})});
  return {status:res.status,body:await res.json(),cookie:res.headers.get('set-cookie')?.split(';')[0]};
 };
 const mailToken=async(email:string,subject:string)=>{
  for(const name of (await readdir('.mail')).sort().reverse()) {const mail=JSON.parse(await readFile('.mail/'+name,'utf8'));if(mail.to===email&&mail.subject===subject)return new URL(mail.text.split(': ').slice(1).join(': ').split('\n')[0]).searchParams.get('token');}
  throw new Error('Email not found');
 };
 try {
  let ready=false;for(let i=0;i<100;i++){try{await request('/auth/me');ready=true;break;}catch{await new Promise(r=>setTimeout(r,100));}}assert.ok(ready,logs);
  const email=`creator-${randomUUID()}@example.com`;const password='Password123';
  const input={email,password,displayName:'Test Creator',username:'u'+randomUUID().replaceAll('-','').slice(0,12),mainPlatform:'instagram',category:'beauty',acceptTerms:true,isAdult:true};
  assert.equal((await request('/auth/register/creator',input)).status,201);
  assert.equal((await request('/auth/register/creator',input)).status,409);
  assert.equal((await request('/auth/login',{email,password})).status,401);
  const verification=await mailToken(email,'Confirmă adresa de email');
  assert.equal((await request('/auth/verify-email',{token:verification})).status,201);
  assert.equal((await request('/auth/verify-email',{token:verification})).status,400);
  assert.equal((await request('/auth/login',{email,password:'Wrong123'})).status,401);
  const login=await request('/auth/login',{email,password,remember:true});assert.equal(login.status,201);assert.ok(login.cookie);
  const me=await request('/auth/me',undefined,login.cookie);assert.equal(me.body.email,email);assert.equal(me.body.role,'creator');assert.equal(me.body.password_hash,undefined);
  assert.equal((await request('/creators/username-available?u='+input.username)).body.available,false);
  assert.equal((await request('/auth/forgot-password',{email})).status,201);
  const reset=await mailToken(email,'Resetează parola');
  assert.equal((await request('/auth/reset-password',{token:reset,password:'NewPassword123'})).status,201);
  assert.equal((await request('/auth/me',undefined,login.cookie)).status,401);
  assert.equal((await request('/auth/reset-password',{token:reset,password:'NewPassword123'})).status,400);
  assert.equal((await request('/auth/login',{email,password})).status,401);
  const next=await request('/auth/login',{email,password:'NewPassword123'});assert.equal(next.status,201);
  assert.equal((await request('/auth/logout',{},next.cookie)).status,201);
  assert.equal((await request('/auth/me',undefined,next.cookie)).status,401);
  assert.equal((await request('/auth/register/brand',{email:'brand-'+randomUUID()+'@example.com',password,companyName:'Test Brand',contactName:'Contact',industry:'Tech',acceptTerms:true})).status,201);
  assert.equal((await request('/auth/register/creator',{...input,email:'bad@example.com',isAdult:false})).status,400);
  const badOrigin=await fetch('http://127.0.0.1:3001/api/auth/logout',{method:'POST',headers:{Origin:'https://attacker.example','Content-Type':'application/json'},body:'{}'});assert.equal(badOrigin.status,403);
 } finally {child.kill();await new Promise(r=>child.once('exit',r));await scoped.end();await db.query(`DROP SCHEMA ${schema} CASCADE`);await db.end();}
});
