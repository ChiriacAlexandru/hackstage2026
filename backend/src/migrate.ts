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
  const campaignsApplied = await c.query('SELECT 1 FROM schema_migrations WHERE version=2');
  if (!campaignsApplied.rowCount) {
   await c.query(readFileSync(resolve(__dirname,'002-campaigns.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(2)');
  }
  const collaborations = await c.query('SELECT 1 FROM schema_migrations WHERE version=3');
  if (!collaborations.rowCount) {
   await c.query(readFileSync(resolve(__dirname,'003-collaborations.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(3)');
  }
  if (!(await c.query('SELECT 1 FROM schema_migrations WHERE version=4')).rowCount) {
   await c.query(readFileSync(resolve(__dirname,'004-licenses.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(4)');
  }
  if (!(await c.query('SELECT 1 FROM schema_migrations WHERE version=5')).rowCount) {
   await c.query(readFileSync(resolve(__dirname,'005-messages.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(5)');
  }
  if (!(await c.query('SELECT 1 FROM schema_migrations WHERE version=6')).rowCount) {
   await c.query(readFileSync(resolve(__dirname,'006-credits.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(6)');
  }
  if (!(await c.query('SELECT 1 FROM schema_migrations WHERE version=7')).rowCount) {
   await c.query(readFileSync(resolve(__dirname,'007-billing.sql'),'utf8'));
   await c.query('INSERT INTO schema_migrations(version) VALUES(7)');
  }
  await c.query('COMMIT'); console.log('Database migrations complete.');
 } catch(e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); await db.end(); }
}
migrate().catch(() => { console.error('Migration failed. Check DATABASE_URL and PostgreSQL availability.'); process.exitCode=1; });
