import { BusinessModule } from './business/business.module';
import { EarningsController } from './earnings.controller';
import { BillingController } from './billing.controller';
import { CreditController } from './credit.controller';
import { MessageController } from './message.controller';
import { LicenseController } from './license.controller';
import { CollaborationController } from './collaboration.controller';
import { CollaborationService } from './collaboration.service';
import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module';
import { CampaignService } from './campaign.service';

@Module({
  imports: [AuthModule, BusinessModule],
  controllers: [CollaborationController, LicenseController, MessageController, CreditController, BillingController, EarningsController],
  providers: [CampaignService, CollaborationService],
})
export class CampaignModule {}
