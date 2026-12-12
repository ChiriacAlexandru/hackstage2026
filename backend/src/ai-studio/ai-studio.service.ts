import { Injectable, NotFoundException } from '@nestjs/common';
import { Database } from '../database';
import { CampaignContextService } from './services/campaign-context.service';
import { PromptManagementService } from './services/prompt-management.service';
import { VideoEligibilityService } from './services/video-eligibility.service';
@Injectable()
export class AiStudioService {
  constructor(
    private readonly db: Database,
    private readonly context: CampaignContextService,
    private readonly prompts: PromptManagementService,
    private readonly video: VideoEligibilityService,
  ) {}
  async get(brandId: string, id: string, collaborationId?: string) {
    const row = await this.prompts.owned(brandId, id);
    const ctx = await this.prompts.refreshStatus(row);
    const collaborations = (
      await this.db.query(
        'SELECT co.id,co.influencer_id AS "influencerId",co.type,co.decision,u.display_name AS name FROM collaborations co JOIN users u ON u.id=co.influencer_id WHERE co.campaign_id=$1',
        [row.campaign_id],
      )
    ).rows;
    return {
      id: row.id,
      status: row.status,
      version: row.current_version,
      content: row.current_content,
      originalGeneratedContent: row.original_generated_content,
      campaignId: row.campaign_id,
      productId: row.product_id,
      collaborationId: row.collaboration_id,
      influencerId: row.influencer_id,
      campaign: { id: row.campaign_id, name: ctx.context.campaign.name },
      product: { id: row.product_id, ...ctx.context.product },
      influencer: ctx.context.influencer,
      collaborations,
      contextSnapshot: row.campaign_context_snapshot,
      model: row.model,
      promptTemplateVersion: row.prompt_template_version,
      inputTokens: row.input_tokens,
      outputTokens: row.output_tokens,
      generationMs: row.generation_ms,
      updatedAt: row.updated_at,
      errorCode: row.error_code,
      videoGeneration: await this.video.check(
        brandId,
        id,
        collaborationId || row.collaboration_id || undefined,
      ),
    };
  }
  async forProduct(brandId: string, productId: string) {
    const p = await this.db.query('SELECT 1 FROM products WHERE id=$1 AND brand_id=$2', [
      productId,
      brandId,
    ]);
    if (!p.rowCount) throw new NotFoundException();
    const rows = (
      await this.db.query(
        'SELECT * FROM ai_advertisement_scripts WHERE brand_id=$1 AND product_id=$2 ORDER BY created_at DESC',
        [brandId, productId],
      )
    ).rows;
    for (const row of rows) await this.prompts.refreshStatus(row);
    return rows.map((r) => ({
      id: r.id,
      campaignId: r.campaign_id,
      collaborationId: r.collaboration_id,
      status: r.status,
      version: r.current_version,
      updatedAt: r.updated_at,
    }));
  }
  async summary(brandId: string) {
    return (
      await this.db.query(
        `SELECT id,product_id AS "productId",campaign_id AS "campaignId",collaboration_id AS "collaborationId",
         status,current_version AS version,updated_at AS "updatedAt"
         FROM ai_advertisement_scripts WHERE brand_id=$1 ORDER BY updated_at DESC,id`,
        [brandId],
      )
    ).rows;
  }
}
