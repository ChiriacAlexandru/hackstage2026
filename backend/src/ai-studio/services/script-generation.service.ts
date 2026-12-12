import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Database } from '../../database';
import { CREATIVE_PROVIDER, CreativeProvider, GenerationError } from '../providers/openai.provider';
import { canonicalize } from '../schemas/advertisement-script.schema';
import { CampaignContextService, contextHash } from './campaign-context.service';
import { PromptManagementService } from './prompt-management.service';
import { GenerateScriptDto, RegenerateScriptDto } from '../dto/script.dto';
export function idempotencyKey(key?: string) {
  if (!key || key.length > 128 || !/^[a-zA-Z0-9._:-]+$/.test(key))
    throw new BadRequestException('Idempotency-Key este obligatoriu (maxim 128 caractere).');
  return key;
}
@Injectable()
export class ScriptGenerationService implements OnModuleInit, OnModuleDestroy {
  private timer?: ReturnType<typeof setInterval>;
  private busy = false;
  private readonly logger = new Logger(ScriptGenerationService.name);
  constructor(
    private readonly db: Database,
    private readonly context: CampaignContextService,
    private readonly prompts: PromptManagementService,
    @Inject(CREATIVE_PROVIDER) private readonly provider: CreativeProvider,
  ) {}
  onModuleInit() {
    this.timer = setInterval(() => {
      void this.tick();
    }, 1000);
    this.timer.unref();
  }
  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }
  async enqueue(
    brandId: string,
    input: GenerateScriptDto,
    key: string,
    regenerate?: { id: string; data: RegenerateScriptDto },
  ) {
    idempotencyKey(key);
    const ctx = await this.context.build(
      brandId,
      input.campaignId,
      input.productId,
      input.collaborationId,
    );
    const c = await this.db.connect();
    try {
      await c.query('BEGIN');
      const requestKey = contextHash({
        brandId,
        key,
        operation: regenerate ? 'regenerate' : 'generate',
      });
      await c.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))', [requestKey]);
      const fingerprint = contextHash({
        campaignId: input.campaignId,
        productId: input.productId,
        collaborationId: input.collaborationId || null,
        instructions: input.additionalInstructions || '',
        regenerate: regenerate ? { id: regenerate.id, ...regenerate.data } : null,
      });
      const replay = await c.query(
        'SELECT script_id,request_fingerprint FROM ai_generation_jobs WHERE request_key=$1',
        [requestKey],
      );
      const instructions = input.additionalInstructions || '';
      if (replay.rows[0]) {
        if (replay.rows[0].request_fingerprint !== fingerprint)
          throw new ConflictException('Cheia de idempotency a fost folosită cu alte date.');
        await c.query('COMMIT');
        return { id: replay.rows[0].script_id };
      }
      let row: any;
      if (regenerate) row = await this.prompts.owned(brandId, regenerate.id, c, true);
      else {
        const r = await c.query(
          `INSERT INTO ai_advertisement_scripts(id,brand_id,product_id,campaign_id,collaboration_id,influencer_id) VALUES($1,$2,$3,$4,$5,$6)
     ON CONFLICT(campaign_id,product_id,collaboration_id) DO UPDATE SET id=ai_advertisement_scripts.id RETURNING *`,
          [
            randomUUID(),
            brandId,
            input.productId,
            input.campaignId,
            input.collaborationId || null,
            ctx.collaboration?.influencer_id || null,
          ],
        );
        row = r.rows[0];
      }
      if (
        regenerate?.data.expectedVersion !== undefined &&
        regenerate.data.expectedVersion !== row.current_version
      )
        throw new ConflictException('Versiunea s-a modificat. Reîncarcă scenariul.');
      const active = await c.query(
        "SELECT id FROM ai_generation_jobs WHERE script_id=$1 AND status IN ('PENDING','GENERATING')",
        [row.id],
      );
      if (active.rowCount && regenerate)
        throw new ConflictException('Există deja o generare în desfășurare.');
      if (
        active.rowCount ||
        (!regenerate &&
          row.current_content &&
          row.campaign_context_hash === ctx.hash &&
          ['READY', 'EDITED'].includes(row.status))
      ) {
        await c.query('COMMIT');
        return { id: row.id };
      }
      await c.query(
        `INSERT INTO ai_generation_jobs(id,script_id,request_key,base_version,context_snapshot,context_hash,additional_instructions,reference_content,requested_by,source) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          randomUUID(),
          row.id,
          requestKey,
          row.current_version,
          JSON.stringify(ctx.context),
          ctx.hash,
          instructions,
          regenerate?.data.preserveManualChanges && (!row.influencer_id || ctx.context.influencer)
            ? JSON.stringify(row.current_content)
            : null,
          brandId,
          row.current_version ? 'AI_REGENERATED' : 'AI_GENERATED',
        ],
      );
      await c.query('UPDATE ai_generation_jobs SET request_fingerprint=$1 WHERE request_key=$2', [
        fingerprint,
        requestKey,
      ]);
      await c.query(
        "UPDATE ai_advertisement_scripts SET status='PENDING',error_code=null,updated_at=now() WHERE id=$1",
        [row.id],
      );
      await c.query('COMMIT');
      this.logger.log(JSON.stringify({ event: 'script_queued', scriptId: row.id }));
      return { id: row.id };
    } catch (e) {
      await c.query('ROLLBACK');
      throw e;
    } finally {
      c.release();
    }
  }
  async regenerate(brandId: string, id: string, data: RegenerateScriptDto, key: string) {
    const row = await this.prompts.owned(brandId, id);
    return this.enqueue(
      brandId,
      {
        campaignId: row.campaign_id,
        productId: row.product_id,
        collaborationId: row.collaboration_id,
        additionalInstructions: data.additionalInstructions,
      },
      key,
      { id, data },
    );
  }
  async tick() {
    if (this.busy) return;
    this.busy = true;
    try {
      // Repair the commit/enqueue gap after a crash without replaying existing provider jobs.
      const missing = await this.db.query(
        `SELECT c.id,c.brand_id,c.product_id FROM campaigns c LEFT JOIN ai_advertisement_scripts s ON s.campaign_id=c.id AND s.collaboration_id IS NULL WHERE c.status='active' AND c.type<>'classic' AND c.auto_generate_script AND s.id IS NULL ORDER BY c.created_at LIMIT 5`,
      );
      for (const c of missing.rows)
        await this.enqueue(
          c.brand_id,
          { campaignId: c.id, productId: c.product_id },
          'campaign:' + c.id,
        );
      // Never automatically replay an ambiguous provider call after a process crash.
      const expired = await this.db.query(
        "UPDATE ai_generation_jobs SET status='FAILED',finished_at=now() WHERE status='GENERATING' AND lease_until<now() RETURNING script_id",
      );
      for (const r of expired.rows)
        await this.db.query(
          "UPDATE ai_advertisement_scripts SET status='FAILED',error_code='GENERATION_INTERRUPTED' WHERE id=$1 AND status='GENERATING'",
          [r.script_id],
        );
      const { rows } = await this.db.query(
        `UPDATE ai_generation_jobs SET status='GENERATING',lease_until=now()+interval '6 minutes' WHERE id=(SELECT id FROM ai_generation_jobs WHERE status='PENDING' ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT 1) RETURNING *`,
      );
      if (rows[0]) await this.process(rows[0]);
    } catch {
      this.logger.warn('AI queue unavailable; check migrations/database.');
    } finally {
      this.busy = false;
    }
  }
  private async process(job: any) {
    await this.db.query(
      "UPDATE ai_advertisement_scripts SET status='GENERATING',updated_at=now() WHERE id=$1",
      [job.script_id],
    );
    try {
      const response = await this.provider.generate(
        job.context_snapshot,
        job.additional_instructions,
        job.reference_content,
      );
      let content;
      try {
        content = canonicalize(
          response.content,
          job.context_snapshot.campaign.durationSeconds,
          job.context_snapshot.campaign.language,
          job.context_snapshot.campaign.aspectRatio,
          job.context_snapshot.campaign.channels,
        );
      } catch {
        throw new GenerationError('INVALID_STRUCTURED_OUTPUT');
      }
      // Context might change during an external call. Never label the result as current in that case.
      const current = await this.prompts.owned(job.requested_by, job.script_id);
      const actual = await this.context.build(
        current.brand_id,
        current.campaign_id,
        current.product_id,
        current.collaboration_id,
      );
      const c = await this.db.connect();
      try {
        await c.query('BEGIN');
        const row = await this.prompts.owned(job.requested_by, job.script_id, c, true);
        const lease = await c.query(
          "SELECT 1 FROM ai_generation_jobs WHERE id=$1 AND status='GENERATING' AND lease_until>now() FOR UPDATE",
          [job.id],
        );
        if (!lease.rowCount) throw new GenerationError('GENERATION_INTERRUPTED');
        if (row.current_version !== job.base_version) throw new ConflictException();
        await this.prompts.writeVersion(
          c,
          row,
          content,
          job.source,
          job.requested_by,
          job.context_snapshot,
          job.context_hash,
          job.additional_instructions,
          { ...response, rawContent: response.content },
        );
        if (actual.hash !== job.context_hash)
          await c.query("UPDATE ai_advertisement_scripts SET status='OUTDATED' WHERE id=$1", [
            row.id,
          ]);
        await c.query(
          "UPDATE ai_generation_jobs SET status='READY',finished_at=now() WHERE id=$1",
          [job.id],
        );
        await c.query('COMMIT');
      } catch (e) {
        await c.query('ROLLBACK');
        throw e;
      } finally {
        c.release();
      }
      this.logger.log(
        JSON.stringify({
          event: 'script_generated',
          scriptId: job.script_id,
          model: response.model,
          inputTokens: response.inputTokens,
          outputTokens: response.outputTokens,
          durationMs: response.durationMs,
        }),
      );
    } catch (e) {
      const code =
        e instanceof GenerationError
          ? e.code
          : e instanceof ConflictException
            ? 'VERSION_CONFLICT'
            : 'GENERATION_FAILED';
      const failed = await this.db.query(
        "UPDATE ai_generation_jobs SET status='FAILED',finished_at=now() WHERE id=$1 AND status='GENERATING'",
        [job.id],
      );
      if (failed.rowCount)
        await this.db.query(
          "UPDATE ai_advertisement_scripts SET status='FAILED',error_code=$1,updated_at=now() WHERE id=$2 AND current_version=$3 AND NOT EXISTS(SELECT 1 FROM ai_generation_jobs WHERE script_id=$2 AND status IN ('PENDING','GENERATING'))",
          [code, job.script_id, job.base_version],
        );
      this.logger.warn(JSON.stringify({ event: 'script_failed', scriptId: job.script_id, code }));
    }
  }
}
