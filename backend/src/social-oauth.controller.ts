import { BadRequestException, Controller, Get, Header, Param, Post, Query, Req, Res, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { Request, Response } from 'express';
import { randomBytes } from 'node:crypto';
import { AuthGuard, Roles, SESSION_COOKIE } from './auth.guard';
import { Database } from './database';
import { digest } from './security';

const providers = {
  instagram: { authorize:'https://www.instagram.com/oauth/authorize', token:'https://api.instagram.com/oauth/access_token', scope:'instagram_business_basic' },
  tiktok: { authorize:'https://www.tiktok.com/v2/auth/authorize/', token:'https://open.tiktokapis.com/v2/oauth/token/', scope:'user.info.basic,user.info.profile,user.info.stats' },
  facebook: { authorize:'https://www.facebook.com/v27.0/dialog/oauth', token:'https://graph.facebook.com/v27.0/oauth/access_token', scope:'pages_show_list,pages_read_engagement' },
};
type Platform = keyof typeof providers;
type Snapshot = {id:string; title:string; url:string; followers?:number; posts?:number; likes?:number};
class SelectPageError extends Error {}

function settings(platform: Platform) {
  const prefix=platform.toUpperCase();
  const id=process.env[prefix+'_CLIENT_ID'];
  const secret=process.env[prefix+'_CLIENT_SECRET'];
  const redirect=process.env[prefix+'_REDIRECT_URI'];
  return id && secret && redirect ? {id,secret,redirect} : undefined;
}

function provider(value: string): Platform {
  if (!Object.hasOwn(providers,value)) throw new BadRequestException('Platformă indisponibilă.');
  return value as Platform;
}

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res=await fetch(url,{...init,redirect:'error',signal:AbortSignal.timeout(10000)});
  if (!res.ok) throw new Error('Cererea către platformă a eșuat.');
  return await res.json() as T;
}

async function importProfile(platform: Platform, code: string, config: NonNullable<ReturnType<typeof settings>>): Promise<Snapshot> {
  const params=new URLSearchParams({
    [platform==='tiktok'?'client_key':'client_id']:config.id, client_secret:config.secret,
    code,redirect_uri:config.redirect,grant_type:'authorization_code',
  });
  const endpoint=providers[platform].token;
  const token=platform==='facebook'
    ? await json<{access_token?:string}>(endpoint+'?'+params)
    : await json<{access_token?:string}>(endpoint,{method:'POST',body:params});
  if (!token.access_token) throw new Error('Autorizare incompletă.');
  const headers={Authorization:'Bearer '+token.access_token};

  if (platform==='instagram') {
    const data=await json<{id:string;username:string;followers_count?:number;media_count?:number}>(
      'https://graph.instagram.com/v27.0/me?fields=id,username,followers_count,media_count',{headers});
    if (!data.id || !/^[a-zA-Z0-9._]{1,30}$/.test(data.username)) throw new Error('Profil invalid.');
    return {id:data.id,title:'@'+data.username,url:'https://www.instagram.com/'+data.username+'/',followers:data.followers_count,posts:data.media_count};
  }
  if (platform==='tiktok') {
    const data=await json<{data?:{user?:{open_id:string;username:string;display_name:string;follower_count?:number;video_count?:number;likes_count?:number}}}>(
      'https://open.tiktokapis.com/v2/user/info/?fields=open_id,username,display_name,follower_count,video_count,likes_count',{headers});
    const user=data.data?.user;
    if (!user?.open_id || !/^[a-zA-Z0-9._]{1,30}$/.test(user.username)) throw new Error('Profil invalid.');
    return {id:user.open_id,title:user.display_name || '@'+user.username,url:'https://www.tiktok.com/@'+user.username,
      followers:user.follower_count,posts:user.video_count,likes:user.likes_count};
  }
  const pages=await json<{data?:{id:string;name:string;access_token:string}[];paging?:{next?:string}}>(
    'https://graph.facebook.com/v27.0/me/accounts?fields=id,name,access_token&limit=2',{headers});
  if (pages.paging?.next || pages.data?.length!==1) throw new SelectPageError();
  const page=pages.data[0];
  if (!/^\d+$/.test(page.id) || !page.access_token) throw new Error('Pagină invalidă.');
  const stats=await json<{followers_count?:number}>('https://graph.facebook.com/v27.0/'+page.id+'?fields=followers_count',
    {headers:{Authorization:'Bearer '+page.access_token}});
  return {id:page.id,title:page.name,url:'https://www.facebook.com/'+page.id,followers:stats.followers_count};
}

@Controller('creator/social-oauth')
@UseGuards(AuthGuard)
@Roles('creator')
export class SocialOAuthController {
  constructor(private readonly db:Database) {}

  @Get('status') @Header('Cache-Control','private, no-store')
  status() {return {instagram:!!settings('instagram'),tiktok:!!settings('tiktok'),facebook:!!settings('facebook')};}

  @Post(':platform/authorize') @Header('Cache-Control','private, no-store')
  async authorize(@Req() req:Request,@Param('platform') rawPlatform:string) {
    const platform=provider(rawPlatform);
    const config=settings(platform);
    if (!config) throw new ServiceUnavailableException('Integrarea trebuie configurată.');
    const state=randomBytes(32).toString('hex');
    await this.db.query(`INSERT INTO social_oauth_states(state_hash,session_hash,platform,expires_at)
      VALUES($1,$2,$3,now()+interval '10 minutes')
      ON CONFLICT(session_hash,platform) DO UPDATE SET state_hash=excluded.state_hash,expires_at=excluded.expires_at`,
      [digest(state),digest(req.cookies[SESSION_COOKIE]),platform]);
    const params=new URLSearchParams({
      [platform==='tiktok'?'client_key':'client_id']:config.id,
      redirect_uri:config.redirect,response_type:'code',scope:providers[platform].scope,state,
    });
    return {url:providers[platform].authorize+'?'+params};
  }

  @Get(':platform/callback') @Header('Cache-Control','no-store') @Header('Referrer-Policy','no-referrer')
  async callback(@Req() req:Request,@Res() res:Response,@Param('platform') rawPlatform:string,
    @Query('state') state:unknown,@Query('code') code:unknown) {
    const platform=provider(rawPlatform);
    const back=new URL('/creator/social-accounts',process.env.FRONTEND_URL);
    let status='error';
    try {
      const config=settings(platform);
      if (!config || typeof state!=='string' || !/^[a-f0-9]{64}$/.test(state)) throw new Error();
      const sessionHash=digest(req.cookies[SESSION_COOKIE]);
      const consumed=await this.db.query(`DELETE FROM social_oauth_states
        WHERE state_hash=$1 AND session_hash=$2 AND platform=$3 AND expires_at>now() RETURNING state_hash`,
        [digest(state),sessionHash,platform]);
      if (!consumed.rowCount || typeof code!=='string' || !code || code.length>4096) throw new Error();
      const {url,...snapshot}=await importProfile(platform,code,config);
      const saved=await this.db.query(`INSERT INTO social_accounts(user_id,platform,url,verified_profile)
        SELECT user_id,$2,$3,$4 FROM auth_sessions WHERE token_hash=$1 AND expires_at>now()
        ON CONFLICT(user_id,platform) DO UPDATE SET url=excluded.url,verified_profile=excluded.verified_profile`,
        [sessionHash,platform,url,{...snapshot,syncedAt:new Date().toISOString()}]);
      if (saved.rowCount) status='connected';
    } catch (e) {
      if (e instanceof SelectPageError) status='select-page';
    }
    back.searchParams.set(platform,status);
    res.redirect(303,back.toString());
  }
}
