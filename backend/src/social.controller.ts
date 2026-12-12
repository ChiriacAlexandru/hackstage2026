import { BadRequestException, Body, Controller, Delete, Get, Header, Param, Put, Req, UseGuards } from '@nestjs/common';
import { IsString, MaxLength } from 'class-validator';
import { AuthGuard, Roles } from './auth.guard';
import { AuthUser } from './auth.service';
import { Database } from './database';

const hosts: Record<string, string> = {
  instagram:'instagram.com', tiktok:'tiktok.com', youtube:'youtube.com', facebook:'facebook.com',
};
class LinkDto {
  @IsString() @MaxLength(500) url!: string;
}
type SessionRequest = { user: AuthUser };

function platformHost(platform: string) {
  if (!Object.hasOwn(hosts, platform)) throw new BadRequestException('Platformă indisponibilă.');
  return hosts[platform];
}

@Controller('creator/social-accounts')
@UseGuards(AuthGuard)
@Roles('creator')
export class SocialController {
  constructor(private readonly db: Database) {}

  @Get() @Header('Cache-Control', 'private, no-store')
  async list(@Req() req: SessionRequest) {
    const {rows} = await this.db.query('SELECT platform, url, youtube_channel AS "youtubeChannel", verified_profile AS "verifiedProfile" FROM social_accounts WHERE user_id=$1 ORDER BY platform', [req.user.id]);
    return rows;
  }

  @Put(':platform')
  async save(@Req() req: SessionRequest, @Param('platform') platform: string, @Body() input: LinkDto) {
    const host = platformHost(platform);
    let url: URL;
    try {
      url = new URL(input.url);
      if (url.protocol !== 'https:' || ![host, 'www.'+host, 'm.'+host].includes(url.hostname) ||
          url.username || url.password || url.port || url.pathname === '/') throw new Error();
    } catch {
      throw new BadRequestException('Introdu un link HTTPS către un profil de pe platforma aleasă.');
    }
    const {rows} = await this.db.query(
      'INSERT INTO social_accounts(user_id,platform,url) VALUES($1,$2,$3) ON CONFLICT(user_id,platform) DO UPDATE SET url=excluded.url,youtube_channel=NULL,verified_profile=NULL RETURNING platform,url',
      [req.user.id, platform, url.href],
    );
    return rows[0];
  }

  @Delete(':platform')
  async remove(@Req() req: SessionRequest, @Param('platform') platform: string) {
    platformHost(platform);
    await this.db.query('DELETE FROM social_accounts WHERE user_id=$1 AND platform=$2', [req.user.id, platform]);
    return {ok:true};
  }
}
