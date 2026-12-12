import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth.module';
import { CampaignModule } from './campaign.module';
@Module({imports:[AuthModule,CampaignModule,ThrottlerModule.forRoot([{ttl:60000,limit:20}])],providers:[{provide:APP_GUARD,useClass:ThrottlerGuard}]})
export class AppModule {}
