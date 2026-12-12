import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard, Roles } from './auth.guard';
import type { AuthUser } from './auth.service';
import { OfferDto, DecisionDto } from './collaboration.dto';
import { CollaborationService } from './collaboration.service';

type Session = Request & { user: AuthUser };

@Controller('collaborations')
@UseGuards(AuthGuard)
export class CollaborationController {
  constructor(private readonly service: CollaborationService) {}

  @Get()
  list(@Req() req: Session) {
    return this.service.list(req.user);
  }

  @Get('creators')
  @Roles('brand')
  creators() {
    return this.service.creators();
  }

  @Post()
  @Roles('brand')
  offer(@Req() req: Session, @Body() dto: OfferDto) {
    return this.service.offer(req.user.id, dto);
  }

  @Patch(':id')
  decide(@Req() req: Session, @Param('id', ParseUUIDPipe) id: string, @Body() dto: DecisionDto) {
    return this.service.decide(req.user, id, dto);
  }
}
