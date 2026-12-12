import { getStorageToken } from '@nestjs/throttler';
import 'reflect-metadata';
import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { scriptFixture } from './fixtures/script';
const { AppModule } = require('../dist/app.module');
const { Database } = require('../dist/database');
const { CREATIVE_PROVIDER } = require('../dist/ai-studio/providers/openai.provider');
const { hashPassword } = require('../dist/security');
async function main() {
  const schema = 'ui_test_' + randomUUID().replaceAll('-', '');
  const admin = new Pool({
    connectionString: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL,
  });
  await admin.query(`CREATE SCHEMA ${schema}`);
  await writeFile('.ui-test-schema.json', JSON.stringify({ schema }));
  const url = new URL(process.env.TEST_DATABASE_URL || process.env.DATABASE_URL!);
  url.searchParams.set('options', `-c search_path=${schema}`);
  const db = new Pool({ connectionString: url.toString() });
  for (const file of [
    'src/schema.sql',
    'src/migrations/002_ai_studio.sql',
    'src/migrations/003_ai_integrity.sql',
    'src/migrations/004_brand_context.sql',
      'src/profiles.sql',
      'src/social.sql',
      'src/catalog.sql',
      'src/youtube.sql',
      'src/social-oauth.sql',
      'src/migrations/020_platform_integration.sql',
      'src/004-licenses.sql',
      'src/005-messages.sql',
      'src/006-credits.sql',
      'src/007-billing.sql',
      'src/migrations/022_ai_video.sql',

  ])
    await db.query(await readFile(file, 'utf8'));
  const provider = {
    generate: async (context: any) => ({
      content: scriptFixture(context),
      model: 'ui-test-provider',
      inputTokens: 123,
      outputTokens: 456,
      durationMs: 1,
    }),
  };
  const mod = await Test.createTestingModule({ imports: [AppModule] })
    // Browser suites share one IP; rate limiting is verified by the backend integration tests.
    .overrideProvider(getStorageToken())
    .useValue({increment: async () => ({totalHits:1,timeToExpire:60,isBlocked:false,timeToBlockExpire:0})})
    .overrideProvider(Database)
    .useValue(db)
    .overrideProvider(CREATIVE_PROVIDER)
    .useValue(provider)
    .compile();
  const app = mod.createNestApplication({ logger: ['error', 'warn'] });
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  const id = randomUUID();
  await db.query(
    "INSERT INTO users(id,email,password_hash,role,display_name,email_verified_at) VALUES($1,'ui-brand@example.com',$2,'brand','UI Brand',now())",
    [id, await hashPassword('UiPassword123')],
  );
  await db.query(
    "INSERT INTO brand_profiles(user_id,company_name,contact_name,industry) VALUES($1,'UI Brand','UI Test','Tech')",
    [id],
  );
  await app.listen(3002, '127.0.0.1');
  console.log('UI_TEST_SERVER_READY');
  let closing = false;
  const close = async () => {
    if (closing) return;
    closing = true;
    await app.close();
    await db.end();
    await admin.query(`DROP SCHEMA ${schema} CASCADE`);
    await admin.end();
    process.exit(0);
  };
  process.on('SIGINT', () => void close());
  process.on('SIGTERM', () => void close());
}
main().catch(() => {
  console.error('UI test server failed');
  process.exitCode = 1;
});
