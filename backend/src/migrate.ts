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
  for (const [version, file] of [[2, '002_ai_studio.sql'],[3, '003_ai_integrity.sql'],[4, '004_brand_context.sql']] as const) {
   const applied = await c.query('SELECT 1 FROM schema_migrations WHERE version=$1', [version]);
   if (!applied.rowCount) {
    await c.query(readFileSync(resolve(__dirname, 'migrations', file), 'utf8'));
    await c.query('INSERT INTO schema_migrations(version) VALUES($1)', [version]);
   }
  }
  await c.query('COMMIT'); console.log('Database migrations complete.');
 } catch(e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); await db.end(); }
}
migrate().catch(() => { console.error('Migration failed. Check DATABASE_URL and PostgreSQL availability.'); process.exitCode=1; });
