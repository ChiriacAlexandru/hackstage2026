import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Database } from './database';
async function migrate() {
 const db = new Database(); const c = await db.connect();
 try {
  await c.query('BEGIN'); await c.query("SELECT pg_advisory_xact_lock(761245)");
  await c.query('CREATE TABLE IF NOT EXISTS schema_migrations (version integer PRIMARY KEY, applied_at timestamptz DEFAULT now())');
  const { rowCount } = await c.query('SELECT 1 FROM schema_migrations WHERE version=1');
  if (!rowCount) { await c.query(readFileSync(resolve(__dirname,'schema.sql'),'utf8')); await c.query('INSERT INTO schema_migrations(version) VALUES(1)'); }
  const profiles = await c.query('SELECT 1 FROM schema_migrations WHERE version=3');
  if (!profiles.rowCount) {
   await c.query(readFileSync(resolve(__dirname,'profiles.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(3)');
  }
  const social = await c.query('SELECT 1 FROM schema_migrations WHERE version=4');
  if (!social.rowCount) {
   await c.query(readFileSync(resolve(__dirname,'social.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(4)');
  }
  const catalog = await c.query('SELECT 1 FROM schema_migrations WHERE version=5');
  if (!catalog.rowCount) {
   await c.query(readFileSync(resolve(__dirname,'catalog.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(5)');
  }
  const youtube = await c.query('SELECT 1 FROM schema_migrations WHERE version=6');
  if (!youtube.rowCount) {
   await c.query(readFileSync(resolve(__dirname,'youtube.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(6)');
  }
  const socialOAuth = await c.query('SELECT 1 FROM schema_migrations WHERE version=7');
  if (!socialOAuth.rowCount) {
   await c.query(readFileSync(resolve(__dirname,'social-oauth.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(7)');
  }
  await c.query('COMMIT'); console.log('Database migrations complete.');
 } catch(e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); await db.end(); }
}
migrate().catch(() => { console.error('Migration failed. Check DATABASE_URL and PostgreSQL availability.'); process.exitCode=1; });
