import 'reflect-metadata';
import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
const { AppModule } = require('../dist/app.module');
const { Database } = require('../dist/database');
const { ScriptGenerationService } = require('../dist/ai-studio/services/script-generation.service');
const { digest } = require('../dist/security');
async function main() {
  if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is required');
  const schema = 'live_smoke_' + randomUUID().replaceAll('-', '');
  const admin = new Pool({ connectionString: process.env.DATABASE_URL });
  await admin.query(`CREATE SCHEMA ${schema}`);
  const url = new URL(process.env.DATABASE_URL!);
  url.searchParams.set('options', `-c search_path=${schema}`);
  const db = new Pool({ connectionString: url.toString() });
  let app: any;
  try {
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
    const mod = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(Database)
      .useValue(db)
      .compile();
    app = mod.createNestApplication({ logger: ['warn', 'error'] });
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.listen(0, '127.0.0.1');
    app.get(ScriptGenerationService).onModuleDestroy();
    const id = randomUUID(),
      raw = randomUUID();
    await db.query(
      "INSERT INTO users(id,email,password_hash,role,display_name,email_verified_at) VALUES($1,$2,'test-only','brand','Live smoke brand',now())",
      [id, id + '@example.com'],
    );
    await db.query(
      "INSERT INTO brand_profiles(user_id,company_name,contact_name,industry) VALUES($1,'Live API smoke test','Test','Stationery')",
      [id],
    );
    await db.query(
      "INSERT INTO auth_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '1 hour')",
      [digest(raw), id],
    );
    const base = await app.getUrl();
    const req = async (path: string, body?: unknown, method?: string) => {
      const r = await fetch(base + '/api' + path, {
        method: method || (body ? 'POST' : 'GET'),
        headers: {
          'Content-Type': 'application/json',
          Cookie: 'hackstage_session=' + raw,
          'Idempotency-Key': randomUUID(),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const data = await r.json();
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return data;
    };
    const p = await req('/brand/products', {
      name: 'Notebook',
      category: 'Stationery',
      price: 25,
      description: 'A paper notebook with a blue cover and 80 plain pages.',
      keyBenefits: ['80 plain pages', 'Blue cover'],
      targetAudience: 'Adults who enjoy handwritten notes',
    });
    const c = await req('/brand/campaigns', {
      name: 'Notebook introduction',
      productId: p.id,
      objective: 'Awareness',
      type: 'ai_ads',
      status: 'active',
      budget: 500,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
      channels: ['instagram'],
      brief:
        'Introduce this notebook factually with an inviting, simple call to action. Do not invent personal testimonials.',
      targetAudience: 'Adults interested in handwritten notes',
      deliverables: ['One 15-second vertical commercial'],
      language: 'ro',
      durationSeconds: 15,
      aspectRatio: '9:16',
    });
    const list = await req(`/ai-studio/products/${p.id}/scripts`);
    const scriptId = list[0].id;
    await app.get(ScriptGenerationService).tick();
    let s = await req('/ai-studio/scripts/' + scriptId);
    if (s.status !== 'READY') throw new Error(s.errorCode || s.status);
    console.log(
      JSON.stringify({
        check: 'LIVE_OPENAI_GENERATION',
        status: s.status,
        model: s.model,
        version: s.version,
        inputTokens: s.inputTokens,
        outputTokens: s.outputTokens,
        scenes: s.content.scenes.length,
        duration: s.content.durationSeconds,
        campaignPersisted: c.id === s.campaignId,
      }),
    );
    s = await req(
      '/ai-studio/scripts/' + scriptId,
      { expectedVersion: 1, content: { hook: 'Scrie ideile tale.' } },
      'PATCH',
    );
    if (s.version !== 2) throw new Error('Manual edit failed');
    await req(`/ai-studio/scripts/${scriptId}/regenerate`, {
      expectedVersion: 2,
      preserveManualChanges: true,
      additionalInstructions:
        'Keep the concept simple and factual. Retain the saved hook if possible.',
    });
    await app.get(ScriptGenerationService).tick();
    s = await req('/ai-studio/scripts/' + scriptId);
    if (s.status !== 'READY' || s.version !== 3)
      throw new Error(s.errorCode || 'Regeneration failed');
    const history = await req(`/ai-studio/scripts/${scriptId}/versions`);
    if (history.length !== 3) throw new Error('Version history failed');
    console.log(
      JSON.stringify({
        check: 'LIVE_REGENERATION_AND_PERSISTENCE',
        status: s.status,
        version: s.version,
        history: history.length,
        originalPreserved: !!s.originalGeneratedContent,
        videoAllowed: s.videoGeneration.allowed,
      }),
    );
  } finally {
    if (app) await app.close();
    await db.end();
    await admin.query(`DROP SCHEMA ${schema} CASCADE`);
    await admin.end();
  }
}
main().catch((e) => {
  console.error('Live AI smoke failed:', e.message);
  process.exitCode = 1;
});
