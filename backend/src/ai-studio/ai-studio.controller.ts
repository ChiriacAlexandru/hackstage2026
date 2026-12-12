import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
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
  @Get('scripts/:id') get(@Req() r: UserRequest, @Param('id', ParseUUIDPipe) id: string) {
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
  @Get('scripts/:id/video-eligibility') eligibility(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Query('collaborationId', new ParseUUIDPipe({ optional: true })) collaborationId?: string,
  ) {
    return this.video.check(r.user.id, id, collaborationId);
  }
  @Post('scripts/:id/generate-video') videoGeneration(
    @Req() r: UserRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: GenerateVideoDto,
  ) {
    return this.video.generate(r.user.id, id, dto.collaborationId, dto.scriptVersion);
  }
}
