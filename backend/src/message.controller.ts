import { Body, Controller, Get, NotFoundException, Param, ParseUUIDPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsString, Length, Matches, IsOptional } from 'class-validator';
import type { Request } from 'express';
import { AuthGuard } from './auth.guard';
import type { AuthUser } from './auth.service';
import { Database } from './database';

class MessageInput {
  @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(1,2000)
  body!: string;
}
class MessagePage {
  @IsOptional()
  @Matches(/^[1-9]\d{0,17}$/)
  before?: string;
}
type Session = Request & {user: AuthUser};
const participant = '(c.brand_id=$2 OR o.influencer_id=$2)';

@Controller('messages')
@UseGuards(AuthGuard)
export class MessageController {
  constructor(private readonly db: Database) {}

  @Get(':id')
  async list(@Req() req: Session, @Param('id',ParseUUIDPipe) id: string, @Query() page: MessagePage) {
    const {rows:[thread]} = await this.db.query(`SELECT o.id, ARRAY(
      SELECT json_build_object('id',m.id::text,'body',m.body,'mine',m.sender_id=$2,'sentAt',m.sent_at)
      FROM collaboration_messages m WHERE m.collaboration_id=o.id
      AND ($3::bigint IS NULL OR m.id<$3) ORDER BY m.id DESC LIMIT 51
    ) AS messages FROM collaborations o JOIN campaigns c ON c.id=o.campaign_id
    WHERE o.id=$1 AND ${participant}`, [id,req.user.id,page.before ?? null]);
    if (!thread) throw new NotFoundException('Conversația nu este disponibilă.');
    return {messages:thread.messages.slice(0,50).reverse(), hasMore:thread.messages.length>50};
  }

  @Post(':id')
  async send(@Req() req: Session, @Param('id',ParseUUIDPipe) id: string, @Body() input: MessageInput) {
    const {rows:[message]} = await this.db.query(`INSERT INTO collaboration_messages(collaboration_id,sender_id,body)
      SELECT o.id,$2,$3 FROM collaborations o JOIN campaigns c ON c.id=o.campaign_id
      WHERE o.id=$1 AND ${participant} RETURNING id::text,body,true AS mine,sent_at AS "sentAt"`, [id,req.user.id,input.body]);
    if (!message) throw new NotFoundException('Conversația nu este disponibilă.');
    return message;
  }
}
