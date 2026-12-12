import { DirectoryController } from './directory.controller';
import { MarketplaceController } from './marketplace.controller';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth.module';
@Module({controllers:[MarketplaceController,DirectoryController],imports:[AuthModule,ThrottlerModule.forRoot([{ttl:60000,limit:20}])],providers:[{provide:APP_GUARD,useClass:ThrottlerGuard}]})
export class AppModule {}
