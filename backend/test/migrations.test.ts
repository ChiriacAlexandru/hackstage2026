import 'dotenv/config';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {Pool} from 'pg';

test('migration runner upgrades fresh, Stefania and feature schemas twice without losing data', {skip:!process.env.TEST_DATABASE_URL, timeout:60000}, async () => {
 const admin = new Pool({connectionString:process.env.TEST_DATABASE_URL});
 try {
  for (const variant of ['fresh','stefania','feature']) {
   const schema='migration_test_'+randomUUID().replaceAll('-','');
   await admin.query(`CREATE SCHEMA ${schema}`);
   const url=new URL(process.env.TEST_DATABASE_URL!);url.searchParams.set('options',`-c search_path=${schema}`);
   const db=new Pool({connectionString:url.toString()});
   try {
    if (variant!=='fresh') {
     const files=['schema.sql', ...(variant==='stefania' ? ['profiles.sql','social.sql','catalog.sql','youtube.sql','social-oauth.sql'] : ['002-campaigns.sql','003-collaborations.sql','004-licenses.sql','005-messages.sql','006-credits.sql','007-billing.sql'])];
     for (const file of files) await db.query(await readFile('src/'+file,'utf8'));
     await db.query('CREATE TABLE schema_migrations(version integer PRIMARY KEY, applied_at timestamptz DEFAULT now()); INSERT INTO schema_migrations(version) SELECT generate_series(1,7)');
    }
    let brand: string | undefined, creator: string | undefined, campaign: string | undefined, collaboration: string | undefined;
    if (variant==='feature') {
     brand=randomUUID();creator=randomUUID();campaign=randomUUID();collaboration=randomUUID();
     await db.query("INSERT INTO users(id,email,password_hash,role,display_name) VALUES($1,'brand@test.example','unused','brand','Brand'),($2,'creator@test.example','unused','creator','Creator')",[brand,creator]);
     await db.query("INSERT INTO brand_profiles(user_id,company_name,contact_name,industry) VALUES($1,'Brand','Contact','Tech')",[brand]);
     await db.query("INSERT INTO creator_profiles(user_id,username,main_platform,category) VALUES($1,'creator','instagram','tech')",[creator]);
     await db.query("INSERT INTO campaigns(id,brand_id,name,product_name,objective,type,status,budget,start_date,end_date,channels,brief,target_audience,deliverables) VALUES($1,$2,'Legacy campaign','Legacy product','Awareness','classic','active',1500,'2026-01-01','2099-12-31',ARRAY['instagram'],'Original brief','Adults',ARRAY['One Reel'])",[campaign,brand]);
     await db.query("INSERT INTO collaborations(id,campaign_id,creator_id,service,platform,fee,deadline,brief,status) VALUES($1,$2,$3,'Reel','instagram',600,'2099-12-01','Original brief','in_progress')",[collaboration,campaign,creator]);
     await db.query("INSERT INTO collaboration_messages(collaboration_id,sender_id,body) VALUES($1,$2,'Preserved message')",[collaboration,creator]);
    }
    for (let run=0;run<2;run++) {
     const result=spawnSync(process.execPath,[require.resolve('tsx/cli'),'src/migrate.ts'],{env:{...process.env,DATABASE_URL:url.toString()},encoding:'utf8'});
     assert.equal(result.status,0,variant+': '+result.stdout+result.stderr);
    }
    assert.ok((await db.query("SELECT to_regclass('ai_advertisement_scripts') AS t")).rows[0].t);
    assert.ok((await db.query("SELECT to_regclass('ai_script_approval_requests') AS t")).rows[0].t);
    if (variant==='feature') {
     assert.equal((await db.query('SELECT product_id FROM campaigns WHERE id=$1',[campaign])).rows[0].product_id,campaign);
     assert.equal((await db.query('SELECT influencer_id,decision FROM collaborations WHERE id=$1',[collaboration])).rows[0].influencer_id,creator);
     assert.equal((await db.query('SELECT body FROM collaboration_messages')).rows[0].body,'Preserved message');
    }
   } finally {await db.end();await admin.query(`DROP SCHEMA ${schema} CASCADE`);}
  }
 } finally {await admin.end();}
});
