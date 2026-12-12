import { EarningsController } from './earnings.controller';
import { BillingController } from './billing.controller';
import { CreditController } from './credit.controller';
import { MessageController } from './message.controller';
import { LicenseController } from './license.controller';
import { CollaborationController } from './collaboration.controller';
import { CollaborationService } from './collaboration.service';
import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module';
import { CampaignController } from './campaign.controller';
import { CampaignService } from './campaign.service';

@Module({
  imports: [AuthModule],
  controllers: [CampaignController, CollaborationController, LicenseController, MessageController, CreditController, BillingController, EarningsController],
  providers: [CampaignService, CollaborationService],
})
export class CampaignModule {}
