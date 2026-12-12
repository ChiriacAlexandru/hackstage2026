import { getStorageToken } from '@nestjs/throttler';
import 'reflect-metadata';
import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import sharp from 'sharp';
import { scriptFixture } from './fixtures/script';
const { AppModule } = require('../dist/app.module');
const { Database } = require('../dist/database');
const { CREATIVE_PROVIDER } = require('../dist/ai-studio/providers/openai.provider');
const { AdVideoProvider } = require('../dist/ai-studio/providers/ad-video.provider');
const { MistralSpeechProvider } = require('../dist/ai-studio/providers/mistral-speech.provider');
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
    'src/migrations/023_guided_ad_creation.sql',
    'src/migrations/024_video_review.sql',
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
  const creatorId = randomUUID();
  const creatorAvatar = await sharp({
    create: { width: 64, height: 64, channels: 3, background: '#361e3d' },
  })
    .webp()
    .toBuffer();
  const previewVideo = await readFile('test/fixtures/studio-preview.mp4');
  const interruptedRenders = new Set<string>();
  const mod = await Test.createTestingModule({ imports: [AppModule] })
    // Browser suites share one IP; rate limiting is verified by the backend integration tests.
    .overrideProvider(getStorageToken())
    .useValue({
      increment: async () => ({
        totalHits: 1,
        timeToExpire: 60,
        isBlocked: false,
        timeToBlockExpire: 0,
      }),
    })
    .overrideProvider(Database)
    .useValue(db)
    .overrideProvider(CREATIVE_PROVIDER)
    .useValue(provider)
    .overrideProvider(MistralSpeechProvider)
    .useValue({
      hasVoice: (id: string) => id === creatorId,
      requireVoice: () => undefined,
      synthesize: async () => {
        await wait(2300);
        return { audioBase64: 'test-audio' };
      },
    })
    .overrideProvider(AdVideoProvider)
    .useValue({
      hasFalKey: () => true,
      requireConfiguration: () => undefined,
      editImage: async () => {
        // Let the browser observe preparation on the test-only worker.
        await wait(2300);
        return 'test-image';
      },
      submit: async (_image: string, _audio: string, script: { targetAudience: string }) => {
        if (!interruptedRenders.has(script.targetAudience)) {
          interruptedRenders.add(script.targetAudience);
          throw new Error('Test provider interrupted the first render');
        }
        return randomUUID();
      },
      result: async (_id: string, onFinalizing: () => Promise<void>) => {
        await onFinalizing();
        await wait(2300);
        return previewVideo;
      },
    })
    .compile();
  const app = mod.createNestApplication({ logger: ['error', 'warn'] });
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  const id = randomUUID();
  const newBrandId = randomUUID();
  const brandPassword = await hashPassword('UiPassword123');
  await db.query(
    `INSERT INTO users(id,email,password_hash,role,display_name,email_verified_at)
     VALUES($1,'ui-brand@example.com',$3,'brand','UI Brand',now()),
           ($2,'ui-new-brand@example.com',$3,'brand','First Video',now())`,
    [id, newBrandId, brandPassword],
  );
  await db.query(
    `INSERT INTO brand_profiles(user_id,company_name,contact_name,industry)
     VALUES($1,'UI Brand','UI Test','Tech'), ($2,'First Video','UI Test','Tech')`,
    [id, newBrandId],
  );
  await db.query(
    "INSERT INTO users(id,email,password_hash,role,display_name,email_verified_at,avatar_webp) VALUES($1,'ui-creator@example.com',$2,'creator','Studio Test Creator',now(),$3)",
    [creatorId, await hashPassword('UiPassword123'), creatorAvatar],
  );
  await db.query(
    "INSERT INTO creator_profiles(user_id,username,main_platform,category,published) VALUES($1,'studio_test_creator','instagram','tech',true)",
    [creatorId],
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
main().catch((error: unknown) => {
  console.error('UI test server failed', error instanceof Error ? error.message : error);
  process.exit(1);
});
