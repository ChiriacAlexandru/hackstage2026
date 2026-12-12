import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Database } from './database';
async function migrate() {
 let activeMigration = 'auth';
 const db = new Database(); const c = await db.connect();
 try {
  await c.query('BEGIN'); await c.query("SELECT pg_advisory_xact_lock(761245)");
  await c.query('CREATE TABLE IF NOT EXISTS schema_migrations (version integer PRIMARY KEY, applied_at timestamptz DEFAULT now())');
  const { rowCount } = await c.query('SELECT 1 FROM schema_migrations WHERE version=1');
  if (!rowCount) { await c.query(readFileSync(resolve(__dirname,'schema.sql'),'utf8')); await c.query('INSERT INTO schema_migrations(version) VALUES(1)'); }
  // Branches previously reused integer versions. Track integration migrations by name
  // and inspect the schema before adopting pre-existing migrations.
  await c.query('CREATE TABLE IF NOT EXISTS module_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  const plan = [
   ['legacy-platform-prepare', 'migrations/018_legacy_platform_prepare.sql', 'SELECT false AS applied'],
   ['ai-studio', 'migrations/002_ai_studio.sql', "SELECT to_regclass('ai_advertisement_scripts') IS NOT NULL AS applied"],
   ['ai-integrity', 'migrations/003_ai_integrity.sql', "SELECT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='ai_generation_jobs' AND column_name='request_fingerprint') AS applied"],
   ['brand-context', 'migrations/004_brand_context.sql', "SELECT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='brand_profiles' AND column_name='settings') AS applied"],
   ['profiles', 'profiles.sql', "SELECT EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='users' AND column_name='avatar_webp') AS applied"],
   ['social', 'social.sql', "SELECT to_regclass('social_accounts') IS NOT NULL AS applied"],
   ['catalog', 'catalog.sql', "SELECT to_regclass('catalog_items') IS NOT NULL AS applied"],
   ['youtube', 'youtube.sql', "SELECT to_regclass('youtube_oauth_states') IS NOT NULL AS applied"],
   ['social-oauth', 'social-oauth.sql', "SELECT to_regclass('social_oauth_states') IS NOT NULL AS applied"],
   ['catalog-data-bridge', 'migrations/019_catalog_data_bridge.sql', 'SELECT false AS applied'],
   ['platform-integration', 'migrations/020_platform_integration.sql', 'SELECT false AS applied'],
   ['legacy-platform-bridge', 'migrations/021_legacy_platform_bridge.sql', 'SELECT false AS applied'],
   ['licenses', '004-licenses.sql', "SELECT to_regclass('licenses') IS NOT NULL AS applied"],
   ['messages', '005-messages.sql', "SELECT to_regclass('collaboration_messages') IS NOT NULL AS applied"],
   ['credits', '006-credits.sql', "SELECT to_regclass('credit_wallets') IS NOT NULL AS applied"],
   ['billing', '007-billing.sql', "SELECT to_regclass('billing_documents') IS NOT NULL AS applied"],
   ['ai-video', 'migrations/022_ai_video.sql', 'SELECT false AS applied'],
   ['video-review', 'migrations/024_video_review.sql', 'SELECT false AS applied'],
   ['guided-ad-creation', 'migrations/023_guided_ad_creation.sql', 'SELECT false AS applied'],
  ];
  for (const [name, file, probe] of plan) {
   activeMigration = name;
   if ((await c.query('SELECT 1 FROM module_migrations WHERE name=$1', [name])).rowCount) continue;
   if (!(await c.query(probe)).rows[0].applied) await c.query(readFileSync(resolve(__dirname, file), 'utf8'));
   await c.query('INSERT INTO module_migrations(name) VALUES($1)', [name]);
  }
  await c.query('COMMIT'); console.log('Database migrations complete.');
 } catch(e) { await c.query('ROLLBACK'); console.error('Migration step failed:', activeMigration, (e as {code?:string}).code); throw e; } finally { c.release(); await db.end(); }
}
migrate().catch(() => { console.error('Migration failed. Check DATABASE_URL and PostgreSQL availability.'); process.exitCode=1; });
