import { Module } from '@nestjs/common';
import { Database } from './database';
import { MailService } from './mail';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { AuthController } from './auth.controller';
@Module({controllers:[AuthController],providers:[Database,MailService,AuthService,AuthGuard],exports:[Database,AuthService,AuthGuard]})
export class AuthModule {}
