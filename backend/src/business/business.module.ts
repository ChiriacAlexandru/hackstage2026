import { Module } from '@nestjs/common';
import { AuthModule } from '../auth.module';
import { AiStudioModule } from '../ai-studio/ai-studio.module';
import { BusinessController } from './business.controller';
import { BusinessService } from './business.service';
@Module({
  imports: [AuthModule, AiStudioModule],
  controllers: [BusinessController],
  providers: [BusinessService],
  exports: [BusinessService],
})
export class BusinessModule {}
