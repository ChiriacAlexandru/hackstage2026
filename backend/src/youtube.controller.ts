import { Controller, Get, Header, Post, Query, Req, Res, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { createHash, randomBytes } from 'node:crypto';
import { AuthGuard, Roles, SESSION_COOKIE } from './auth.guard';
import { AuthUser } from './auth.service';
import { Database } from './database';
import { digest } from './security';

function config() {
  const { YOUTUBE_CLIENT_ID: id, YOUTUBE_CLIENT_SECRET: secret, YOUTUBE_REDIRECT_URI: redirect }=process.env;
  return id && secret && redirect ? {id,secret,redirect} : undefined;
}
type SessionRequest = Request & {user: AuthUser};
type Channel = {
  id: string;
  snippet?: {title?: string};
  statistics?: {subscriberCount?: string; hiddenSubscriberCount?: boolean; viewCount?: string; videoCount?: string};
};

@Controller('creator/youtube')
@UseGuards(AuthGuard)
@Roles('creator')
export class YoutubeController {
  constructor(private readonly db: Database) {}

  @Get('status') @Header('Cache-Control','private, no-store')
  status() {return {configured:!!config()};}

  @Post('authorize') @Header('Cache-Control','private, no-store')
  async authorize(@Req() req:SessionRequest) {
    const settings=config();
    if (!settings) throw new ServiceUnavailableException('Integrarea YouTube trebuie configurată.');
    const state=randomBytes(32).toString('hex');
    const verifier=randomBytes(48).toString('base64url');
    await this.db.query(`
      INSERT INTO youtube_oauth_states(state_hash,session_hash,expires_at,verifier)
      VALUES($1,$2,now()+interval '10 minutes',$3)
      ON CONFLICT(session_hash) DO UPDATE SET state_hash=excluded.state_hash,expires_at=excluded.expires_at,verifier=excluded.verifier`,
      [digest(state),digest(req.cookies[SESSION_COOKIE]),verifier]);
    const params=new URLSearchParams({
      client_id:settings.id, redirect_uri:settings.redirect, response_type:'code', state,
      scope:'https://www.googleapis.com/auth/youtube.readonly',
      code_challenge:createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method:'S256', access_type:'online',
    });
    return {url:'https://accounts.google.com/o/oauth2/v2/auth?'+params};
  }

  @Get('callback') @Header('Cache-Control','no-store') @Header('Referrer-Policy','no-referrer')
  async callback(@Req() req:SessionRequest,@Res() res:Response,@Query('state') state:unknown,@Query('code') code:unknown) {
    const back= new URL('/creator/social-accounts',process.env.FRONTEND_URL);
    let status='error';
    try {
      const settings=config();
      if (!settings || typeof state!=='string' || !/^[a-f0-9]{64}$/.test(state)) throw new Error();
      const sessionHash=digest(req.cookies[SESSION_COOKIE]);
      const {rows}=await this.db.query(`DELETE FROM youtube_oauth_states
        WHERE state_hash=$1 AND session_hash=$2 AND expires_at>now() RETURNING verifier`,[digest(state),sessionHash]);
      if (!rows[0] || typeof code!=='string' || !code || code.length>4096) throw new Error();

      const token=await fetch('https://oauth2.googleapis.com/token',{
        method:'POST',signal:AbortSignal.timeout(10000),body:new URLSearchParams({
          client_id:settings.id,client_secret:settings.secret,redirect_uri:settings.redirect,
          code,code_verifier:rows[0].verifier,grant_type:'authorization_code',
        }),
      });
      if (!token.ok) throw new Error();
      const credentials=await token.json() as {access_token?: string};
      if (!credentials.access_token) throw new Error();
      const response=await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true',{
        headers:{Authorization:'Bearer '+credentials.access_token},signal:AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error();
      const data=await response.json() as {items?: Channel[]};
      const channel=data.items?.[0];
      if (!channel || !/^UC[A-Za-z0-9_-]{22}$/.test(channel.id)) throw new Error();
      const stats=channel.statistics;
      const snapshot={
        title:channel.snippet?.title ?? '',
        subscribers:stats?.hiddenSubscriberCount ? null : stats?.subscriberCount ?? null,
        views:stats?.viewCount ?? null,videos:stats?.videoCount ?? null,
        syncedAt:new Date().toISOString(),
      };
      const saved=await this.db.query(`INSERT INTO social_accounts(user_id,platform,url,youtube_channel)
        SELECT user_id,'youtube',$2,$3 FROM auth_sessions WHERE token_hash=$1 AND expires_at>now()
        ON CONFLICT(user_id,platform) DO UPDATE SET url=excluded.url,youtube_channel=excluded.youtube_channel`,
        [sessionHash,'https://www.youtube.com/channel/'+channel.id,snapshot]);
      if (saved.rowCount) status='connected';
    } catch { /* Report a generic failure without exposing provider credentials. */ }
    back.searchParams.set('youtube',status);
    res.redirect(303,back.toString());
  }
}
