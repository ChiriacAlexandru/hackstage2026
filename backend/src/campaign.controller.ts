import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard, Roles } from './auth.guard';
import type { AuthUser } from './auth.service';
import { CampaignStatusDto, CreateCampaignDto } from './campaign.dto';
import { CampaignService } from './campaign.service';

type AuthenticatedRequest = Request & { user: AuthUser };

@Controller('brand/campaigns')
@UseGuards(AuthGuard)
@Roles('brand')
export class CampaignController {
  constructor(private readonly campaigns: CampaignService) {}

  @Get()
  list(@Req() req: AuthenticatedRequest) {
    return this.campaigns.list(req.user.id);
  }

  @Get(':id')
  get(@Req() req: AuthenticatedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.campaigns.get(req.user.id, id);
  }

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateCampaignDto) {
    return this.campaigns.save(req.user.id, dto);
  }

  @Put(':id')
  editDraft(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateCampaignDto,
  ) {
    return this.campaigns.save(req.user.id, dto, id);
  }

  @Patch(':id')
  changeStatus(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CampaignStatusDto,
  ) {
    return this.campaigns.changeStatus(req.user.id, id, dto.status);
  }
}
