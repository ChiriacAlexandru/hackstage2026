import {
  Body,
  Controller,
  Get,
  Header,
  Headers,
  Param,
  ParseIntPipe,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { AuthGuard, Roles } from '../auth.guard';
import { AuthUser } from '../auth.service';
import { AiStudioService } from './ai-studio.service';
import {
  GenerateScriptDto,
  GenerateVideoDto,
  RegenerateScriptDto,
  RestoreDto,
  UpdateScriptDto,
} from './dto/script.dto';
import { PromptManagementService } from './services/prompt-management.service';
import { ScriptGenerationService, idempotencyKey } from './services/script-generation.service';
import { VideoEligibilityService } from './services/video-eligibility.service';
import { VideoProductionService } from './services/video-production.service';
type UserRequest = { user: AuthUser };
@Controller('ai-studio')
@UseGuards(AuthGuard)
@Roles('brand')
export class AiStudioController {
  constructor(
    private readonly studio: AiStudioService,
    private readonly generation: ScriptGenerationService,
    private readonly prompts: PromptManagementService,
    private readonly video: VideoEligibilityService,
    private readonly production: VideoProductionService,
  ) {}
  @Post('scripts/generate')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  generate(
    @Req() r: UserRequest,
    @Body() dto: GenerateScriptDto,
    @Headers('idempotency-key') key: string,
  ) {
    return this.generation.enqueue(r.user.id, dto, idempotencyKey(key));
  }
  @Get('scripts') summary(@Req() r: UserRequest) {
    return this.studio.summary(r.user.id);
  }
  @Get('products/:productId/scripts') list(
    @Req() r: UserRequest,
    @Param('productId', ParseUUIDPipe) id: string,
  ) {
    return this.studio.forProduct(r.user.id, id);
  }
  @Get('scripts/:id')
  @Header('Cache-Control', 'private, no-store')
  get(@Req() r: UserRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.studio.get(r.user.id, id);
  }
  @Patch('scripts/:id') async update(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateScriptDto,
  ) {
    await this.prompts.edit(r.user.id, id, dto.expectedVersion, dto.content);
    return this.studio.get(r.user.id, id);
  }
  @Post('scripts/:id/regenerate')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  regenerate(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RegenerateScriptDto,
    @Headers('idempotency-key') key: string,
  ) {
    return this.generation.regenerate(r.user.id, id, dto, idempotencyKey(key));
  }
  @Get('scripts/:id/versions') versions(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.prompts.versions(r.user.id, id);
  }
  @Post('scripts/:id/versions/:version/restore') async restore(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('version', ParseIntPipe) version: number,
    @Body() dto: RestoreDto,
  ) {
    await this.prompts.edit(r.user.id, id, dto.expectedVersion, {}, version);
    return this.studio.get(r.user.id, id);
  }
  @Get('scripts/:id/video-eligibility')
  @Header('Cache-Control', 'private, no-store')
  eligibility(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Query('collaborationId', new ParseUUIDPipe({ optional: true })) collaborationId?: string,
    @Query('scriptVersion', new ParseIntPipe({ optional: true })) scriptVersion?: number,
  ) {
    return this.video.check(r.user.id, id, collaborationId, scriptVersion);
  }
  @Post('scripts/:id/request-approval')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  requestApproval(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GenerateVideoDto,
  ) {
    return this.video.requestApproval(r.user.id, id, dto.collaborationId, dto.scriptVersion);
  }
  @Post('scripts/:id/generate-audio')
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  audioGeneration(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GenerateVideoDto,
  ) {
    return this.video.generateAudio(r.user.id, id, dto.collaborationId, dto.scriptVersion);
  }
  @Post('scripts/:id/generate-video')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  videoGeneration(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GenerateVideoDto,
  ) {
    return this.production.enqueue(r.user.id, id, dto.collaborationId, dto.scriptVersion);
  }
  @Get('scripts/:id/video')
  @Header('Cache-Control', 'no-store')
  async videoStatus(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Query('collaborationId', ParseUUIDPipe) collaborationId: string,
    @Query('scriptVersion', ParseIntPipe) version: number,
  ) {
    const job = await this.production.status(r.user.id, id, collaborationId, version);
    return { job };
  }
  @Get('videos/:id/file')
  @Roles('brand', 'creator')
  @Header('Cache-Control', 'private, no-store')
  @Header('Cross-Origin-Resource-Policy', 'same-site')
  async videoFile(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Headers('range') range: string | undefined,
    @Query('download') download: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const video = await this.production.file(
      r.user.id,
      id,
      download === '1',
      r.user.role === 'creator',
    );
    res.setHeader('Accept-Ranges', 'bytes');
    const options = {
      type: 'video/mp4',
      disposition: `${download === '1' ? 'attachment' : 'inline'}; filename="reclama.mp4"`,
    };
    if (!range) return new StreamableFile(video, options);

    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = match?.[1] ? Number(match[1]) : Math.max(0, video.length - Number(match?.[2]));
    const end =
      match?.[1] && match[2] ? Math.min(Number(match[2]), video.length - 1) : video.length - 1;
    if (!match || start > end || !Number.isSafeInteger(start) || !Number.isSafeInteger(end)) {
      res.status(416).setHeader('Content-Range', `bytes */${video.length}`);
      return;
    }
    res.status(206).setHeader('Content-Range', `bytes ${start}-${end}/${video.length}`);
    return new StreamableFile(video.subarray(start, end + 1), options);
  }
  @Get('video-reviews')
  @Roles('creator')
  reviews(@Req() r: UserRequest) {
    return this.production.reviews(r.user.id);
  }

  @Post('video-reviews/:id/:decision')
  @Roles('creator')
  review(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('decision', new ParseEnumPipe({ approved: 'approved', rejected: 'rejected' }))
    decision: 'approved' | 'rejected',
  ) {
    return this.production.decideReview(r.user.id, id, decision);
  }

  @Get('videos')
  @Header('Cache-Control', 'no-store')
  videos(@Req() r: UserRequest) {
    return this.production.list(r.user.id);
  }
}
