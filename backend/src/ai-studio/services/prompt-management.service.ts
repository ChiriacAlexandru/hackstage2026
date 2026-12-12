import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PoolClient } from 'pg';
import { Database } from '../../database';
import {
  AdvertisementScript,
  canonicalize,
  mergeCreative,
} from '../schemas/advertisement-script.schema';
import { CampaignContextService } from './campaign-context.service';
import { PROMPT_TEMPLATE_VERSION } from '../prompts/creative-director.prompt';
@Injectable()
export class PromptManagementService {
  constructor(
    private readonly db: Database,
    private readonly context: CampaignContextService,
  ) {}
  async owned(brandId: string, id: string, client?: PoolClient, lock = false) {
    const { rows } = await (client || this.db).query(
      `SELECT * FROM ai_advertisement_scripts WHERE id=$1 AND brand_id=$2 ${lock ? 'FOR UPDATE' : ''}`,
      [id, brandId],
    );
    if (!rows[0]) throw new NotFoundException('Scenariul nu a fost găsit.');
    return rows[0];
  }
  async refreshStatus(row: any) {
    const ctx = await this.context.build(
      row.brand_id,
      row.campaign_id,
      row.product_id,
      row.collaboration_id,
    );
    if (
      row.current_version > 0 &&
      row.campaign_context_hash !== ctx.hash &&
      !['PENDING', 'GENERATING', 'FAILED'].includes(row.status)
    ) {
      await this.db.query(
        "UPDATE ai_advertisement_scripts SET status='OUTDATED' WHERE id=$1 AND current_version=$2",
        [row.id, row.current_version],
      );
      row.status = 'OUTDATED';
    }
    return ctx;
  }
  async versions(brandId: string, id: string) {
    await this.owned(brandId, id);
    return (
      await this.db.query(
        'SELECT v.version,v.content,v.source,v.created_at AS "createdAt",u.display_name AS "createdBy" FROM ai_script_versions v JOIN users u ON u.id=v.created_by WHERE script_id=$1 ORDER BY version DESC',
        [id],
      )
    ).rows;
  }
  async writeVersion(
    c: PoolClient,
    row: any,
    content: AdvertisementScript,
    source: string,
    userId: string,
    context: unknown,
    hash: string,
    instructions?: string,
    metadata?: {
      model: string;
      inputTokens: number;
      outputTokens: number;
      durationMs: number;
      rawContent?: unknown;
    },
  ) {
    const version = row.current_version + 1;
    await c.query(
      `INSERT INTO ai_script_versions(id,script_id,version,content,source,additional_instructions,created_by,context_snapshot,context_hash,model,input_tokens,output_tokens) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [
        randomUUID(),
        row.id,
        version,
        JSON.stringify(content),
        source,
        instructions || null,
        userId,
        JSON.stringify(context),
        hash,
        metadata?.model || null,
        metadata?.inputTokens || null,
        metadata?.outputTokens || null,
      ],
    );
    await c.query(
      `UPDATE ai_advertisement_scripts SET current_version=$1,current_content=$2,status=$3,campaign_context_snapshot=$4,campaign_context_hash=$5,updated_at=now(),error_code=null,
   original_generated_content=CASE WHEN $6 THEN coalesce(original_generated_content,$13::jsonb) ELSE original_generated_content END,
   model=coalesce($7,model),input_tokens=coalesce($8,input_tokens),output_tokens=coalesce($9,output_tokens),generation_ms=coalesce($10,generation_ms),
   generated_at=CASE WHEN $6 THEN now() ELSE generated_at END,edited_at=CASE WHEN NOT $6 THEN now() ELSE edited_at END,edited_by=CASE WHEN NOT $6 THEN $11 ELSE edited_by END,
   prompt_template_version=CASE WHEN $6 THEN $14 ELSE prompt_template_version END WHERE id=$12`,
      [
        version,
        JSON.stringify(content),
        metadata ? 'READY' : 'EDITED',
        JSON.stringify(context),
        hash,
        !!metadata,
        metadata?.model || null,
        metadata?.inputTokens ?? null,
        metadata?.outputTokens ?? null,
        metadata?.durationMs ?? null,
        userId,
        row.id,
        JSON.stringify(metadata?.rawContent || content),
        PROMPT_TEMPLATE_VERSION,
      ],
    );
    return version;
  }
  async edit(
    brandId: string,
    id: string,
    expectedVersion: number,
    patch: Record<string, unknown>,
    restoreVersion?: number,
  ) {
    const c = await this.db.connect();
    try {
      await c.query('BEGIN');
      const row = await this.owned(brandId, id, c, true);
      if (row.current_version !== expectedVersion || ['PENDING', 'GENERATING'].includes(row.status))
        throw new ConflictException(
          'Versiunea s-a modificat sau se generează. Reîncarcă scenariul.',
        );
      let content: unknown;
      let snapshot = row.campaign_context_snapshot;
      let hash = row.campaign_context_hash;
      if (restoreVersion) {
        const prev = await c.query(
          'SELECT * FROM ai_script_versions WHERE script_id=$1 AND version=$2',
          [id, restoreVersion],
        );
        if (!prev.rows[0]) throw new NotFoundException('Versiune inexistentă.');
        content = prev.rows[0].content;
        snapshot = prev.rows[0].context_snapshot;
        hash = prev.rows[0].context_hash;
      } else {
        // Schema rejects unknown fields, including immutable IDs and status fields.
        content = mergeCreative(row.current_content, patch);
      }
      let validated: AdvertisementScript;
      try {
        validated = canonicalize(
          content,
          snapshot.campaign.durationSeconds,
          snapshot.campaign.language,
          snapshot.campaign.aspectRatio,
          snapshot.campaign.channels,
        );
      } catch {
        throw new BadRequestException(
          'Conținut invalid. Verifică scenele, duratele, canalele, câmpurile obligatorii și lungimea discursului.',
        );
      }
      const version = await this.writeVersion(
        c,
        row,
        validated,
        restoreVersion ? 'RESTORED' : 'MANUAL_EDIT',
        brandId,
        snapshot,
        hash,
      );
      await c.query('COMMIT');
      return { id, version };
    } catch (e) {
      await c.query('ROLLBACK');
      throw e;
    } finally {
      c.release();
    }
  }
}
