import { Module } from '@nestjs/common';
import { AuthModule } from '../auth.module';
import { AiStudioController } from './ai-studio.controller';
import { AiStudioService } from './ai-studio.service';
import { AdVideoProvider } from './providers/ad-video.provider';
import { MistralSpeechProvider } from './providers/mistral-speech.provider';
import { CREATIVE_PROVIDER, OpenAiProvider } from './providers/openai.provider';
import { CampaignContextService } from './services/campaign-context.service';
import { PromptManagementService } from './services/prompt-management.service';
import { ScriptGenerationService } from './services/script-generation.service';
import { VideoEligibilityService } from './services/video-eligibility.service';
import { VideoProductionService } from './services/video-production.service';
@Module({
  imports: [AuthModule],
  controllers: [AiStudioController],
  providers: [
    AiStudioService,
    CampaignContextService,
    PromptManagementService,
    ScriptGenerationService,
    VideoEligibilityService,
    VideoProductionService,
    AdVideoProvider,
    MistralSpeechProvider,
    { provide: CREATIVE_PROVIDER, useClass: OpenAiProvider },
  ],
  exports: [
    MistralSpeechProvider,
    AiStudioService,
    CampaignContextService,
    ScriptGenerationService,
    VideoEligibilityService,
  ],
})
export class AiStudioModule {}
