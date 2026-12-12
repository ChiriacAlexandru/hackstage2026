import { SocialOAuthController } from './social-oauth.controller';
import { YoutubeController } from './youtube.controller';
import { CatalogController } from './catalog.controller';
import { SocialController } from './social.controller';
import { ProfileController } from './profile.controller';
import { Module } from '@nestjs/common';
import { Database } from './database';
import { MailService } from './mail';
import { AuthService } from './auth.service';
import { AuthGuard } from './auth.guard';
import { AuthController } from './auth.controller';
@Module({controllers:[AuthController,ProfileController,SocialController,CatalogController,YoutubeController,SocialOAuthController],providers:[Database,MailService,AuthService,AuthGuard],exports:[Database,AuthService,AuthGuard]})
export class AuthModule {}
