import { Body, Controller, Header, Get, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { AuthService, AuthUser } from './auth.service';
import { AuthGuard, SESSION_COOKIE } from './auth.guard';
import { BrandDto, CreatorDto, LoginDto, EmailDto, TokenDto, ResetDto } from './dto';
@Controller() @Throttle({default:{ttl:60000,limit:20}})
export class AuthController {
 constructor(private readonly auth:AuthService) {}
 @Post('auth/register/brand') brand(@Body() dto:BrandDto) { return this.auth.register(dto,'brand'); }
 @Post('auth/register/creator') creator(@Body() dto:CreatorDto) { return this.auth.register(dto,'creator'); }
 @Post('auth/login') async login(@Body() dto:LoginDto,@Res({passthrough:true}) res:Response) {
  const {raw,seconds,user}=await this.auth.login(dto);
  res.cookie(SESSION_COOKIE,raw,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/api',...(dto.remember?{maxAge:seconds*1000}:{})});
  return {userId:user.id,accountType:user.role,demo:false,user};
 }
 @Get('auth/me') @Header('Cache-Control', 'private, no-store') @UseGuards(AuthGuard) me(@Req() req:Request&{user:AuthUser}) { return req.user; }
 @Post('auth/logout') async logout(@Req() req:Request,@Res({passthrough:true}) res:Response) { await this.auth.logout(req.cookies?.[SESSION_COOKIE]); res.clearCookie(SESSION_COOKIE,{path:'/api',sameSite:'lax',secure:process.env.NODE_ENV==='production'}); return {ok:true}; }
 @Post('auth/forgot-password') forgot(@Body() dto:EmailDto) { return this.auth.requestToken(dto.email,'reset'); }
 @Post('auth/resend-verification') resend(@Body() dto:EmailDto) { return this.auth.requestToken(dto.email,'verify'); }
 @Post('auth/verify-email') verify(@Body() dto:TokenDto) { return this.auth.consume(dto.token,'verify'); }
 @Post('auth/reset-password') reset(@Body() dto:ResetDto) { return this.auth.consume(dto.token,'reset',dto.password); }
 @Get('creators/username-available') username(@Query('u') username:string) { return this.auth.usernameAvailable(username||''); }
}
