import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { CampaignModule } from './campaign.module';
import { AuthModule } from './auth.module';
import { AiStudioModule } from './ai-studio/ai-studio.module';
import { BusinessModule } from './business/business.module';
@Module({imports:[AuthModule,CampaignModule,AiStudioModule,BusinessModule,ThrottlerModule.forRoot([{ttl:60000,limit:120}])],providers:[{provide:APP_GUARD,useClass:ThrottlerGuard}]})
export class AppModule {}
