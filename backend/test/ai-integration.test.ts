import 'reflect-metadata';
import 'dotenv/config';
import { test } from 'node:test';
import { NotImplementedException } from '@nestjs/common';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';
import { Test } from '@nestjs/testing';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import { scriptFixture } from './fixtures/script';
// Import compiled application: DTO decorator metadata must be emitted by tsc (tsx doesn't emit it).
const { AppModule } = require('../dist/app.module');
const { Database } = require('../dist/database');
const {
  CREATIVE_PROVIDER,
  GenerationError,
} = require('../dist/ai-studio/providers/openai.provider');
const { ScriptGenerationService } = require('../dist/ai-studio/services/script-generation.service');
const { VideoProductionService } = require('../dist/ai-studio/services/video-production.service');
const { AdVideoProvider } = require('../dist/ai-studio/providers/ad-video.provider');
const { MistralSpeechProvider } = require('../dist/ai-studio/providers/mistral-speech.provider');
const { digest } = require('../dist/security');
test(
  'AI Studio: real PostgreSQL, permissions, versions, jobs and consent',
  { skip: !process.env.TEST_DATABASE_URL, timeout: 60000 },
  async (t) => {
    const schema = 'ai_test_' + randomUUID().replaceAll('-', '');
    const admin = new Pool({ connectionString: process.env.TEST_DATABASE_URL });
    await admin.query(`CREATE SCHEMA ${schema}`);
    const url = new URL(process.env.TEST_DATABASE_URL!);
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
    let calls = 0;
    let fail = false;
    let lastReference: any = null;
    let lastContext: any = null;
    const provider = {
      generate: async (context: any, _instructions: string, reference: any) => {
        calls++;
        lastReference = reference;
        lastContext = context;
        if (fail) throw new GenerationError('PROVIDER_TIMEOUT');
        return {
          content: scriptFixture(context),
          model: 'test-provider',
          inputTokens: 123,
          outputTokens: 456,
          durationMs: 10,
        };
      },
    };
    let videoEnabled = false;
    const stages: string[] = [];
    const observedStages: string[] = [];
    async function observeStage() {
      const { rows } = await db.query('SELECT stage FROM ai_video_jobs WHERE lease_token IS NOT NULL');
      observedStages.push(rows[0]?.stage);
    }
    const imageBytes = Buffer.from('mock creator portrait');
    const mp4 = Buffer.from('mock video bytes');
    const falRequestId = randomUUID();
    const mod = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(Database)
      .useValue(db)
      .overrideProvider(CREATIVE_PROVIDER)
      .useValue(provider)
      .overrideProvider(MistralSpeechProvider)
      .useValue({
        hasVoice: (id: string) => id === creator2.id,
        requireVoice: () => undefined,
        synthesize: async (id: string, input: string) => {
          assert.equal(id, creator.id);
          assert.ok(input.trim());
          stages.push('speech');
          await observeStage();
          return { audioBase64: 'mock-audio' };
        },
      })
      .overrideProvider(AdVideoProvider)
      .useValue({
        hasFalKey: () => false,
        requireConfiguration: () => {
          if (!videoEnabled) throw new NotImplementedException();
        },
        editImage: async (portrait: Buffer) => {
          assert.deepEqual(portrait, imageBytes);
          stages.push('image');
          await observeStage();
          return 'mock-image';
        },
        submit: async (image: string, audio: string) => {
          assert.equal(image, 'mock-image');
          assert.equal(audio, 'mock-audio');
          stages.push('submit');
          await observeStage();
          return falRequestId;
        },
        result: async (id: string, onFinalizing: () => Promise<void>) => {
          assert.equal(id, falRequestId);
          stages.push('result');
          await onFinalizing();
          await observeStage();
          return mp4;
        },
      })
      .compile();
    const app = mod.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.listen(0, '127.0.0.1');
    const base = await app.getUrl();
    const worker = app.get(ScriptGenerationService);
    worker.onModuleDestroy();
    const videoWorker = app.get(VideoProductionService);
    videoWorker.onModuleDestroy();
    const rateStorage = app.get(require('@nestjs/throttler').getStorageToken());
    t.beforeEach(() => {
      rateStorage.storage.clear();
      rateStorage.hitExpirations.clear();
    });
    async function user(role: 'brand' | 'creator') {
      const id = randomUUID();
      const raw = randomUUID();
      await db.query(
        'INSERT INTO users(id,email,password_hash,role,display_name,email_verified_at) VALUES($1,$2,$3,$4,$5,now())',
        [id, id + '@example.com', 'unused', role, role + ' Test'],
      );
      if (role === 'brand')
        await db.query(
          "INSERT INTO brand_profiles(user_id,company_name,contact_name,industry) VALUES($1,'Real Brand','Private Contact','Tech')",
          [id],
        );
      else
        await db.query(
          "INSERT INTO creator_profiles(user_id,username,main_platform,category) VALUES($1,$2,'instagram','tech')",
          [id, 'u' + id.replaceAll('-', '').slice(0, 12)],
        );
      await db.query(
        "INSERT INTO auth_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '1 hour')",
        [digest(raw), id],
      );
      return { id, cookie: 'hackstage_session=' + raw };
    }
    const brand = await user('brand'),
      other = await user('brand'),
      creator = await user('creator'),
      creator2 = await user('creator');
    async function request(
      actor: any,
      path: string,
      body?: unknown,
      method?: string,
      key?: string,
    ) {
      const r = await fetch(base + '/api' + path, {
        method: method || (body === undefined ? 'GET' : 'POST'),
        headers: {
          'Content-Type': 'application/json',
          ...(actor ? { Cookie: actor.cookie } : {}),
          ...(key ? { 'Idempotency-Key': key } : {}),
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      return { status: r.status, body: await r.json() };
    }
    const productData = {
      name: 'Real Product',
      category: 'tech',
      price: 99,
      description: 'Verified factual product description.',
      keyBenefits: ['Portable'],
      targetAudience: 'Adults',
    };
    let product: any, campaign: any, script: any;
    let collab1: string, collab2: string;
    const campaignData = (id: string) => ({
      name: 'Real Campaign',
      productId: id,
      objective: 'Awareness',
      type: 'ai_ads',
      status: 'active',
      budget: 500,
      startDate: new Date(Date.now() - 86400000).toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      channels: ['instagram'],
      brief: 'Introduce the product factually without inventing features.',
      targetAudience: 'Adults',
      deliverables: ['One advertisement'],
      durationSeconds: 15,
      language: 'ro',
      aspectRatio: '9:16',
      creators: [
        { id: creator.id, role: 'Licență AI', fee: 100 },
        { id: creator2.id, role: 'Licență AI', fee: 100 },
      ],
    });
    try {
      await t.test(
        'authenticated creation and automatic generation, duplicate creation',
        async () => {
          assert.equal((await request(null, '/brand/products')).status, 401);
          assert.equal((await request(creator, '/brand/products')).status, 403);
          product = (await request(brand, '/brand/products', productData)).body;
          assert.ok(product.id);
          const key = randomUUID();
          const data = campaignData(product.id);
          const c = await request(brand, '/brand/campaigns', data, 'POST', key);
          assert.equal(c.status, 201, JSON.stringify(c.body));
          campaign = c.body;
          assert.equal(
            (await request(brand, '/brand/campaigns', data, 'POST', key)).body.id,
            campaign.id,
          );
          assert.equal(
            (await request(brand, '/brand/campaigns', { ...data, name: 'Changed' }, 'POST', key))
              .status,
            409,
          );
          const list = await request(brand, `/ai-studio/products/${product.id}/scripts`);
          assert.equal(list.body.length, 1);
          assert.equal(list.body[0].status, 'PENDING');
          script = list.body[0];
          await worker.tick();
          const s = await request(brand, `/ai-studio/scripts/${script.id}`);
          assert.equal(s.body.status, 'READY', JSON.stringify(s.body));
          assert.equal(s.body.version, 1);
          assert.equal(calls, 1);
          assert.equal(s.body.contextSnapshot.brand.name, 'Real Brand');
          assert.equal(s.body.contextSnapshot.influencer, null);
          assert.ok(!JSON.stringify(s.body.contextSnapshot).includes('Private Contact'));
          script = s.body;
          collab1 = campaign.creators.find((c: any) => c.id === creator.id).collaborationId;
          collab2 = campaign.creators.find((c: any) => c.id === creator2.id).collaborationId;
        },
      );
      await t.test(
        'manual generation, multiple campaigns per product and creator variants',
        async () => {
          const c = await request(
            brand,
            '/brand/campaigns',
            { ...campaignData(product.id), name: 'Second campaign', status: 'draft' },
            'POST',
            randomUUID(),
          );
          assert.equal(c.status, 201);
          const input = { campaignId: c.body.id, productId: product.id };
          const k = randomUUID();
          const [a, b] = await Promise.all([
            request(brand, '/ai-studio/scripts/generate', input, 'POST', k),
            request(brand, '/ai-studio/scripts/generate', input, 'POST', k),
          ]);
          assert.equal(a.body.id, b.body.id);
          await worker.tick();
          assert.equal(calls, 2);
          const variants = await Promise.all(
            [collab1!, collab2!].map((id) =>
              request(
                brand,
                '/ai-studio/scripts/generate',
                { campaignId: campaign.id, productId: product.id, collaborationId: id },
                'POST',
                randomUUID(),
              ),
            ),
          );
          assert.notEqual(variants[0].body.id, variants[1].body.id);
          await worker.tick();
          await worker.tick();
          assert.equal(
            (await request(brand, `/ai-studio/products/${product.id}/scripts`)).body.length,
            4,
          );
        },
      );
      await t.test('isolation and direct unauthorized video calls', async () => {
        for (const path of [
          `/ai-studio/scripts/${script.id}`,
          `/ai-studio/products/${product.id}/scripts`,
          `/ai-studio/scripts/${script.id}/versions`,
        ])
          assert.equal((await request(other, path)).status, 404);
        assert.equal(
          (
            await request(
              other,
              '/ai-studio/scripts/generate',
              { campaignId: campaign.id, productId: product.id },
              'POST',
              randomUUID(),
            )
          ).status,
          404,
        );
        assert.equal(
          (
            await request(other, `/ai-studio/scripts/${script.id}/generate-video`, {
              collaborationId: collab1!,
              scriptVersion: 1,
            })
          ).status,
          404,
        );
        assert.equal(
          (
            await request(brand, `/ai-studio/scripts/${script.id}/generate-video`, {
              collaborationId: collab1!,
              scriptVersion: 1,
            })
          ).status,
          403,
        );
        assert.equal(
          (
            await request(
              brand,
              `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
            )
          ).body.reason,
          'INFLUENCER_NOT_ACCEPTED',
        );
      });
      await t.test(
        'manual edits, optimistic locking, immutable originals and restoration',
        async () => {
          const edit = await request(
            brand,
            `/ai-studio/scripts/${script.id}`,
            { expectedVersion: 1, content: { script: 'Text schimbat manual.' } },
            'PATCH',
          );
          assert.equal(edit.status, 200, JSON.stringify(edit.body));
          assert.equal(edit.body.version, 2);
          assert.equal(edit.body.content.scenes[0].dialogue, 'Text schimbat manual.');
          assert.equal(edit.body.originalGeneratedContent.script, script.content.script);
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}`,
                { expectedVersion: 1, content: { hook: 'Wrong version' } },
                'PATCH',
              )
            ).status,
            409,
          );
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}`,
                { expectedVersion: 2, content: { unknownField: 'bad' } },
                'PATCH',
              )
            ).status,
            400,
          );
          const restore = await request(
            brand,
            `/ai-studio/scripts/${script.id}/versions/1/restore`,
            { expectedVersion: 2 },
          );
          assert.equal(restore.body.version, 3);
          assert.equal(restore.body.content.script, script.content.script);
          assert.equal(
            (await request(brand, `/ai-studio/scripts/${script.id}/versions`)).body.length,
            3,
          );
        },
      );
      await t.test(
        'regeneration retains reference and history; duplicate request does not call twice',
        async () => {
          const key = randomUUID();
          const body = {
            expectedVersion: 3,
            additionalInstructions: 'Keep the opening.',
            preserveManualChanges: true,
          };
          const a = await request(
            brand,
            `/ai-studio/scripts/${script.id}/regenerate`,
            body,
            'POST',
            key,
          );
          assert.equal(a.status, 201);
          assert.equal(
            (await request(brand, `/ai-studio/scripts/${script.id}/regenerate`, body, 'POST', key))
              .status,
            201,
          );
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/regenerate`,
                { ...body, additionalInstructions: 'Different' },
                'POST',
                key,
              )
            ).status,
            409,
          );
          const before = calls;
          await worker.tick();
          assert.equal(calls, before + 1);
          assert.ok(lastReference);
          assert.equal((await request(brand, `/ai-studio/scripts/${script.id}`)).body.version, 4);
        },
      );
      await t.test(
        'campaign changes mark OUTDATED, provider failures preserve versions, retry recovers',
        async () => {
          assert.equal(
            (
              await request(
                brand,
                `/brand/campaigns/${campaign.id}`,
                { brief: 'Updated verified brief with different creative goals.' },
                'PATCH',
              )
            ).status,
            200,
          );
          const old = await request(brand, `/ai-studio/scripts/${script.id}`);
          assert.equal(old.body.status, 'OUTDATED');
          assert.equal(old.body.version, 4);
          fail = true;
          await request(
            brand,
            `/ai-studio/scripts/${script.id}/regenerate`,
            { expectedVersion: 4, preserveManualChanges: true },
            'POST',
            randomUUID(),
          );
          await worker.tick();
          const failed = await request(brand, `/ai-studio/scripts/${script.id}`);
          assert.equal(failed.body.status, 'FAILED');
          assert.equal(failed.body.version, 4);
          assert.equal(failed.body.errorCode, 'PROVIDER_TIMEOUT');
          fail = false;
          await request(
            brand,
            `/ai-studio/scripts/${script.id}/regenerate`,
            { expectedVersion: 4, preserveManualChanges: true },
            'POST',
            randomUUID(),
          );
          await worker.tick();
          assert.equal((await request(brand, `/ai-studio/scripts/${script.id}`)).body.version, 5);
        },
      );
      await t.test(
        'accepted AI collaboration, exact script approval and private video production',
        async () => {
          assert.equal(
            (
              await request(creator, `/creator/requests/${collab1!}/respond`, {
                decision: 'accepted',
              })
            ).status,
            201,
          );
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
              )
            ).body.reason,
            'CONSENT_REQUIRED',
          );
          const license = (await request(creator, '/creator/licenses')).body[0];
          assert.ok(license.id);
          assert.equal(
            (
              await request(creator, `/creator/licenses/${license.id}/consent`, {
                image: true,
                voice: false,
                terms: true,
              })
            ).status,
            400,
          );
          assert.equal(
            (
              await request(creator, `/creator/licenses/${license.id}/consent`, {
                image: true,
                voice: true,
                terms: true,
              })
            ).status,
            201,
          );
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
              )
            ).body.reason,
            'SCRIPT_APPROVAL_REQUIRED',
          );
          assert.equal(
            (
              await request(creator, `/creator/approvals/${script.id}:${collab1!}`, {
                decision: 'approve',
                version: 5,
              })
            ).status,
            201,
          );
          const eligible = await request(
            brand,
            `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
          );
          assert.equal(eligible.body.allowed, true, JSON.stringify(eligible.body));
          assert.equal(
            (
              await request(brand, `/ai-studio/scripts/${script.id}/generate-video`, {
                collaborationId: collab1!,
                scriptVersion: 4,
              })
            ).status,
            409,
          );
          assert.equal(
            (
              await request(brand, `/ai-studio/scripts/${script.id}/generate-video`, {
                collaborationId: collab1!,
                scriptVersion: 5,
              })
            ).status,
            501,
          );
          await db.query('UPDATE users SET avatar_webp=$2 WHERE id=$1', [creator.id, imageBytes]);
          videoEnabled = true;
          const videoPath = `/ai-studio/scripts/${script.id}/generate-video`;
          const videoInput = { collaborationId: collab1!, scriptVersion: 5 };
          const submitted = await request(brand, videoPath, videoInput);
          assert.equal(submitted.status, 201, JSON.stringify(submitted.body));
          assert.equal(submitted.body.status, 'PENDING');
          assert.equal(submitted.body.stage, 'QUEUED');
          assert.equal((await request(brand, videoPath, videoInput)).body.id, submitted.body.id);
          await videoWorker.tick();
          await db.query('UPDATE ai_video_jobs SET next_check_at=now() WHERE id=$1', [submitted.body.id]);
          await videoWorker.tick();
          const dashboard = await request(brand, '/ai-studio/videos');
          assert.equal(dashboard.body[0].status, 'READY', JSON.stringify(dashboard.body));
          assert.equal(dashboard.body[0].stage, 'COMPLETE');
          assert.deepEqual(stages, ['speech', 'image', 'submit', 'result']);
          assert.deepEqual(observedStages, ['VOICE', 'IMAGE', 'VIDEO', 'FINALIZING']);
          assert.deepEqual((await request(other, '/ai-studio/videos')).body, []);
          const fileUrl = base + '/api/ai-studio/videos/' + submitted.body.id + '/file';
          assert.equal((await fetch(fileUrl, { headers: { Cookie: other.cookie } })).status, 404);
          const file = await fetch(fileUrl, { headers: { Cookie: brand.cookie, Range: 'bytes=0-3' } });
          assert.equal(file.status, 206);
          assert.equal(file.headers.get('content-range'), `bytes 0-3/${mp4.length}`);
          assert.deepEqual(Buffer.from(await file.arrayBuffer()), mp4.subarray(0, 4));
          assert.equal((await fetch(fileUrl + '?download=1', { headers: { Cookie: brand.cookie } })).status, 403);
          assert.equal((await request(creator, '/ai-studio/video-reviews/' + submitted.body.id + '/approved', {})).status, 201);
          const download = await fetch(fileUrl + '?download=1', { headers: { Cookie: brand.cookie } });
          assert.equal(download.headers.get('content-disposition'), 'attachment; filename="reclama.mp4"');
          assert.deepEqual(Buffer.from(await download.arrayBuffer()), mp4);
          videoEnabled = false;
          await request(
            brand,
            `/ai-studio/scripts/${script.id}`,
            { expectedVersion: 5, content: { hook: 'New creative hook' } },
            'PATCH',
          );
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
              )
            ).body.reason,
            'SCRIPT_APPROVAL_REQUIRED',
          );
          await request(creator, `/creator/licenses/${license.id}/revoke`, {});
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
              )
            ).body.reason,
            'CONSENT_REVOKED',
          );
        },
      );
      await t.test(
        'another campaign, classic collaboration, expiry and restrictions cannot grant AI use',
        async () => {
          const otherCollab = await db.query(
            'SELECT co.id FROM collaborations co WHERE co.campaign_id<>$1 LIMIT 1',
            [campaign.id],
          );
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${otherCollab.rows[0].id}`,
              )
            ).body.reason,
            'COLLABORATION_MISMATCH',
          );
          await db.query(
            "UPDATE collaborations SET type='classic',decision='accepted' WHERE id=$1",
            [collab2!],
          );
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab2!}`,
              )
            ).body.reason,
            'AI_NOT_ALLOWED',
          );
          await db.query(
            'UPDATE campaigns SET end_date=current_date-1,start_date=current_date-2 WHERE id=$1',
            [campaign.id],
          );
          assert.equal(
            (await request(brand, `/ai-studio/scripts/${script.id}`)).body.status,
            'OUTDATED',
          );
          // Product changes preserve the entire version history as well.
          assert.equal(
            (
              await request(
                brand,
                `/brand/products/${product.id}`,
                { ...productData, description: 'Updated product description.' },
                'PUT',
              )
            ).status,
            200,
          );
          assert.equal(
            (await request(brand, `/ai-studio/scripts/${script.id}/versions`)).body.length,
            6,
          );
        },
      );
      await t.test(
        'expired agreements, changed scopes and creator restrictions are enforced',
        async () => {
          await request(
            brand,
            `/ai-studio/scripts/${script.id}/regenerate`,
            { expectedVersion: 6, preserveManualChanges: true },
            'POST',
            randomUUID(),
          );
          await worker.tick();
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
              )
            ).body.reason,
            'CONSENT_EXPIRED',
          );
          await db.query(
            'UPDATE campaigns SET start_date=current_date-1,end_date=current_date+30 WHERE id=$1',
            [campaign.id],
          );
          await request(
            brand,
            `/ai-studio/scripts/${script.id}/regenerate`,
            { expectedVersion: 7, preserveManualChanges: true },
            'POST',
            randomUUID(),
          );
          await worker.tick();
          const license = (await request(creator, '/creator/licenses')).body[0];
          await request(creator, `/creator/licenses/${license.id}/consent`, {
            image: true,
            voice: true,
            terms: true,
          });
          await request(creator, `/creator/approvals/${script.id}:${collab1!}`, {
            decision: 'approve',
            version: 8,
          });
          await request(
            creator,
            '/creator/restrictions',
            { categories: ['tech'], brands: [], keywords: [], requireManualApproval: true },
            'PUT',
          );
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
              )
            ).body.reason,
            'CREATOR_RESTRICTIONS',
          );
          await request(
            creator,
            '/creator/restrictions',
            { categories: [], brands: [], keywords: [], requireManualApproval: true },
            'PUT',
          );
          const settings = (await request(brand, '/brand/settings')).body;
          assert.equal(settings.name, 'Real Brand');
          await request(
            brand,
            '/brand/settings',
            { ...settings, tone: 'A new factual brand tone' },
            'PUT',
          );
          assert.equal(
            (await request(brand, `/ai-studio/scripts/${script.id}`)).body.status,
            'OUTDATED',
          );
          await request(
            brand,
            `/ai-studio/scripts/${script.id}/regenerate`,
            { expectedVersion: 8, preserveManualChanges: true },
            'POST',
            randomUUID(),
          );
          await worker.tick();
          assert.equal(
            (
              await request(
                brand,
                `/ai-studio/scripts/${script.id}/video-eligibility?collaborationId=${collab1!}`,
              )
            ).body.reason,
            'CONSENT_SCOPE_CHANGED',
          );
          assert.equal(
            (await request(creator, '/creator/licenses')).body[0].status,
            'pending_consent',
          );
        },
      );
      await t.test(
        'personalized context and references are withheld after consent revocation',
        async () => {
          const license = (await request(creator, '/creator/licenses')).body[0];
          await request(creator, `/creator/licenses/${license.id}/consent`, {
            image: true,
            voice: true,
            terms: true,
          });
          const variant = (
            await request(brand, `/ai-studio/products/${product.id}/scripts`)
          ).body.find((s: any) => s.collaborationId === collab1!);
          await request(
            brand,
            `/ai-studio/scripts/${variant.id}/regenerate`,
            { expectedVersion: variant.version, preserveManualChanges: false },
            'POST',
            randomUUID(),
          );
          await worker.tick();
          assert.equal(lastContext.influencer.name, 'creator Test');
          assert.ok(!JSON.stringify(lastContext).includes('@example.com'));
          const updated = (await request(brand, `/ai-studio/scripts/${variant.id}`)).body;
          await request(creator, `/creator/licenses/${license.id}/revoke`, {});
          await request(
            brand,
            `/ai-studio/scripts/${variant.id}/regenerate`,
            { expectedVersion: updated.version, preserveManualChanges: true },
            'POST',
            randomUUID(),
          );
          await worker.tick();
          assert.equal(lastContext.influencer, null);
          assert.equal(lastReference, null);
        },
      );
      await t.test(
        'expired worker leases fail safely without replaying the provider call',
        async () => {
          const before = calls;
          const current = (await request(brand, `/ai-studio/scripts/${script.id}`)).body;
          await request(
            brand,
            `/ai-studio/scripts/${script.id}/regenerate`,
            { expectedVersion: current.version, preserveManualChanges: true },
            'POST',
            randomUUID(),
          );
          await db.query(
            "UPDATE ai_generation_jobs SET status='GENERATING',lease_until=now()-interval '1 second' WHERE script_id=$1 AND status='PENDING'",
            [script.id],
          );
          await db.query("UPDATE ai_advertisement_scripts SET status='GENERATING' WHERE id=$1", [
            script.id,
          ]);
          await worker.tick();
          const interrupted = (await request(brand, `/ai-studio/scripts/${script.id}`)).body;
          assert.equal(interrupted.status, 'FAILED');
          assert.equal(interrupted.errorCode, 'GENERATION_INTERRUPTED');
          assert.equal(calls, before);
        },
      );
      await t.test('guided campaign invites once and requests approval for the exact version', async () => {
        await db.query('UPDATE users SET avatar_webp=$2 WHERE id=$1', [creator2.id, imageBytes]);
        await db.query('UPDATE creator_profiles SET published=true WHERE user_id=$1', [creator2.id]);
        const service = await request(creator2, '/creator/services/ai-rate', {
          id: 'ai-rate', name: 'Image and voice', description: 'Advertising license',
          price: 250, type: 'ai_license', active: true, unit: 'per ad',
        }, 'PUT');
        assert.equal(service.status, 200);
        const created = await request(brand, '/brand/campaigns', {
          ...campaignData(product.id), name: 'Guided campaign', status: 'draft', creators: [], autoGenerateScript: false,
        }, 'POST', randomUUID());
        assert.equal(created.status, 201);
        const guidedId = created.body.id;
        assert.equal(created.body.autoGenerateScript, false);

        const matchingPath = `/brand/influencers?productId=${product.id}&campaignId=${guidedId}`;
        assert.equal((await request(other, matchingPath)).status, 404);
        const match = (await request(brand, matchingPath)).body.find((c: any) => c.id === creator2.id);
        assert.ok(match.avatar.startsWith('data:image/webp;base64,'));
        assert.equal(match.aiLicensingAvailable, true);
        assert.equal(match.aiLicensingRate, 250);
        assert.equal(match.matchReasons.length, 2);

        const generated = await request(brand, '/ai-studio/scripts/generate', {
          campaignId: guidedId, productId: product.id,
        }, 'POST', randomUUID());
        assert.equal(generated.status, 201);
        await worker.tick();
        const guidedScript = generated.body.id;
        const invitePath = `/brand/campaigns/${guidedId}/ai-invitations`;
        const inviteInput = { influencerId: creator2.id };
        assert.equal((await request(other, invitePath, inviteInput)).status, 404);
        const invited = await Promise.all([request(brand, invitePath, inviteInput), request(brand, invitePath, inviteInput)]);
        assert.equal(invited[0].status, 201, JSON.stringify(invited[0].body));
        const { collaborationId } = invited[0].body;
        assert.equal(invited[1].body.collaborationId, collaborationId);
        const active = (await request(brand, `/brand/campaigns/${guidedId}`)).body;
        assert.equal(active.status, 'active');
        assert.equal(active.creators[0].consentStatus, 'awaiting_acceptance');
        assert.equal(active.creators[0].fee, 250);

        const scriptPath = `/ai-studio/scripts/${guidedScript}`;
        const approvalPath = `${scriptPath}/request-approval`;
        const version = { collaborationId, scriptVersion: 1 };
        assert.equal((await request(brand, `${scriptPath}/generate-video`, version)).status, 403);
        const pending = await request(brand, approvalPath, version);
        assert.equal(pending.status, 201);
        assert.equal(pending.body.reason, 'INFLUENCER_NOT_ACCEPTED');
        assert.equal(pending.body.approvalRequested, true);
        assert.equal((await request(brand, approvalPath, version)).body.approvalRequested, true);

        await request(creator2, `/creator/requests/${collaborationId}/respond`, { decision: 'accepted' });
        const license = (await request(creator2, '/creator/licenses')).body.find((l: any) => l.status === 'pending_consent');
        const creatorApprovalPath = `/creator/approvals/${guidedScript}:${collaborationId}`;
        assert.equal((await request(creator2, creatorApprovalPath, { version: 1, decision: 'approve' })).status, 404);
        await request(creator2, `/creator/licenses/${license.id}/consent`, { image: true, voice: true, terms: true });
        const eligibilityPath = `${scriptPath}/video-eligibility?collaborationId=${collaborationId}`;
        assert.equal((await request(brand, eligibilityPath)).body.reason, 'SCRIPT_APPROVAL_PENDING');
        assert.equal((await request(creator2, creatorApprovalPath, { version: 1, decision: 'reject', reason: 'Revise the opening.' })).status, 201);
        const rejected = (await request(brand, eligibilityPath)).body;
        assert.equal(rejected.reason, 'SCRIPT_APPROVAL_REJECTED');
        assert.equal(rejected.rejectionReason, 'Revise the opening.');
        assert.equal((await request(brand, `${scriptPath}/generate-video`, version)).status, 403);

        const revised = await request(brand, scriptPath, { expectedVersion: 1, content: { hook: 'A new opening' } }, 'PATCH');
        assert.equal(revised.body.version, 2);
        assert.equal((await request(creator2, creatorApprovalPath, { version: 2, decision: 'approve' })).status, 404);
        assert.equal((await request(brand, approvalPath, { ...version, scriptVersion: 2 })).status, 201);
        assert.equal((await request(creator2, creatorApprovalPath, { version: 2, decision: 'approve' })).status, 201);
        assert.equal((await request(brand, eligibilityPath)).body.allowed, true);
      });
      await t.test('generation endpoints enforce a five-per-minute limit', async () => {
        const key = randomUUID();
        const body = { campaignId: campaign.id, productId: product.id };
        for (let i = 0; i < 5; i++)
          assert.equal(
            (await request(brand, '/ai-studio/scripts/generate', body, 'POST', key)).status,
            201,
          );
        assert.equal(
          (await request(brand, '/ai-studio/scripts/generate', body, 'POST', key)).status,
          429,
        );
      });
    } finally {
      await app.close();
      await db.end();
      await admin.query(`DROP SCHEMA ${schema} CASCADE`);
      await admin.end();
    }
  },
);
