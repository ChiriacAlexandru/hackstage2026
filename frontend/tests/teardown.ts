import { readFile, unlink } from 'node:fs/promises';
import { Pool } from 'pg';
import { parse } from 'dotenv';
export default async function teardown() {
  const path = '../backend/.ui-test-schema.json';
  const data = await readFile(path, 'utf8').catch(() => null);
  if (!data) return;
  const { schema } = JSON.parse(data);
  if (!/^ui_test_[a-f0-9]{32}$/.test(schema)) throw new Error('Invalid test schema');
  const env = parse(await readFile('../backend/.env', 'utf8'));
  const db = new Pool({ connectionString: process.env.TEST_DATABASE_URL || env.DATABASE_URL });
  try {
    await db.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
  } finally {
    await db.end();
    await unlink(path);
  }
}
