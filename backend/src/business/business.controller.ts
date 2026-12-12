import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  Logger,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Delete,
  Query,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { z } from 'zod';
import { AuthGuard, Roles } from '../auth.guard';
import { AuthUser } from '../auth.service';
import { Database } from '../database';
import {
  ScriptGenerationService,
  idempotencyKey,
} from '../ai-studio/services/script-generation.service';
import { VideoEligibilityService } from '../ai-studio/services/video-eligibility.service';
import { BusinessService } from './business.service';
import { CampaignPlatformSchema, RestrictionsSchema, parse } from './schemas';
type UserRequest = { user: AuthUser };
@Controller()
@UseGuards(AuthGuard)
export class BusinessController {
  private readonly logger = new Logger(BusinessController.name);
  constructor(
    private readonly business: BusinessService,
    private readonly generation: ScriptGenerationService,
    private readonly db: Database,
    private readonly video: VideoEligibilityService,
  ) {}
  @Get('brand/settings') @Roles('brand') settings(@Req() r: UserRequest) {
    return this.business.settings(r.user.id);
  }
  @Put('brand/settings') @Roles('brand') saveSettings(
    @Req() r: UserRequest,
    @Body() body: unknown,
  ) {
    return this.business.saveSettings(r.user.id, body);
  }
  @Get('brand/products') @Roles('brand') products(@Req() r: UserRequest) {
    return this.business.products(r.user.id);
  }
  @Post('brand/products') @Roles('brand') createProduct(
    @Req() r: UserRequest,
    @Body() body: unknown,
  ) {
    return this.business.saveProduct(r.user.id, body);
  }
  @Put('brand/products/:id') @Roles('brand') saveProduct(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.business.saveProduct(r.user.id, body, id);
  }
  @Delete('brand/products/:id') @Roles('brand') deleteProduct(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.business.deleteProduct(r.user.id, id);
  }
  @Get('brand/influencers') @Roles('brand') @Header('Cache-Control', 'private, no-store') creators(
    @Req() r: UserRequest,
    @Query('productId', new ParseUUIDPipe({ optional: true })) productId?: string,
    @Query('campaignId', new ParseUUIDPipe({ optional: true })) campaignId?: string,
    @Query('platform') platform?: string,
  ) {
    return this.business.creators(r.user.id, productId, campaignId, parse(CampaignPlatformSchema.optional(), platform));
  }
  @Get('brand/campaigns') @Roles('brand') campaigns(@Req() r: UserRequest) {
    return this.business.campaigns(r.user.id);
  }
  @Get('brand/campaigns/:id') @Roles('brand') campaign(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.business.campaigns(r.user.id, id);
  }
  @Post('brand/campaigns') @Roles('brand') async createCampaign(
    @Req() r: UserRequest,
    @Body() body: unknown,
    @Headers('idempotency-key') key: string,
  ) {
    const result = await this.business.createCampaign(r.user.id, body, idempotencyKey(key));
    const campaign: any = await this.business.campaigns(r.user.id, result.id);
    if (result.created && campaign.autoGenerateScript && campaign.status === 'active' && campaign.type !== 'classic') {
      try {
        await this.generation.enqueue(
          r.user.id,
          { campaignId: campaign.id, productId: campaign.productId },
          'campaign:' + campaign.id,
        );
      } catch {
        this.logger.warn(
          JSON.stringify({ event: 'campaign_script_enqueue_failed', campaignId: campaign.id }),
        );
      }
    }
    return campaign;
  }
  @Patch('brand/campaigns/:id') @Roles('brand') async updateCampaign(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    const previous: any = await this.business.campaigns(r.user.id, id);
    const result: any = await this.business.updateCampaign(r.user.id, id, body);
    if (previous.status === 'draft' && result.autoGenerateScript && result.status === 'active' && result.type !== 'classic') {
      try {
        await this.generation.enqueue(
          r.user.id,
          { campaignId: id, productId: result.productId },
          'activate:' + id,
        );
      } catch {
        this.logger.warn('Campaign saved; manual script retry available.');
      }
    }
    return result;
  }
  @Post('brand/campaigns/:id/ai-invitations') @Roles('brand') inviteAiCreator(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    const { influencerId } = parse(z.object({ influencerId: z.uuid() }).strict(), body);
    return this.business.inviteAiCreator(r.user.id, id, influencerId);
  }
  @Get('creator/requests') @Roles('creator') requests(@Req() r: UserRequest) {
    return this.business.creatorRequests(r.user.id);
  }
  @Post('creator/requests/:id/respond') @Roles('creator') respond(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    const v = parse(
      z
        .object({
          decision: z.enum(['accepted', 'declined']),
          note: z.string().max(2000).optional(),
        })
        .strict(),
      body,
    );
    return this.business.respond(r.user.id, id, v.decision, v.note || '');
  }
  @Get('creator/licenses') @Roles('creator') licenses(@Req() r: UserRequest) {
    return this.business.licenses(r.user.id);
  }
  @Post('creator/licenses/:id/consent') @Roles('creator') consent(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown,
  ) {
    return this.business.consent(
      r.user.id,
      id,
      parse(
        z.object({ image: z.boolean(), voice: z.boolean(), terms: z.boolean() }).strict(),
        body,
      ),
    );
  }
  @Post('creator/licenses/:id/revoke') @Roles('creator') revoke(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.business.revoke(r.user.id, id);
  }
  @Get('creator/restrictions') @Roles('creator') async restrictions(@Req() r: UserRequest) {
    return (
      await this.db.query('SELECT restrictions FROM creator_profiles WHERE user_id=$1', [r.user.id])
    ).rows[0].restrictions;
  }
  @Put('creator/restrictions') @Roles('creator') async saveRestrictions(
    @Req() r: UserRequest,
    @Body() body: unknown,
  ) {
    const v = parse(RestrictionsSchema, body);
    await this.db.query('UPDATE creator_profiles SET restrictions=$1 WHERE user_id=$2', [
      JSON.stringify(v),
      r.user.id,
    ]);
    return v;
  }
  @Get('creator/approvals') @Roles('creator') approvals(@Req() r: UserRequest) {
    return this.video.approvals(r.user.id);
  }
  @Post('creator/approvals/:id') @Roles('creator') approve(
    @Req() r: UserRequest,
    @Param('id') id: string,
    @Body() body: unknown,
  ) {
    const v = parse(
      z
        .object({
          decision: z.enum(['approve', 'reject']),
          reason: z.string().max(2000).optional(),
          version: z.number().int().min(1),
        })
        .strict(),
      body,
    );
    const [script, collab] = id.split(':');
    parse(z.string().uuid(), script);
    parse(z.string().uuid(), collab);
    if (v.decision === 'reject' && !v.reason?.trim())
      throw new BadRequestException('Motivul respingerii este obligatoriu.');
    return this.video.approve(r.user.id, script, collab, v.version, v.decision, v.reason);
  }
}
