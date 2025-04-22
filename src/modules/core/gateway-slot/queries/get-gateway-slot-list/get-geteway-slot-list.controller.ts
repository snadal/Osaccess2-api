import { Controller, Get, Injectable, Query, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetGatewaySlotListUseCase } from './get-gateway-slot-list.user-case';
import { GetGatewaySlotListDto } from './get-gateway-slot-list.dto';

@Controller('gateway-slot')
export class GetGatewaySlotListController {
  constructor(
    private readonly getGatewaySlotListUseCase: GetGatewaySlotListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getGatewaySlotList(@Query() getGatewaySlotListDto: GetGatewaySlotListDto) {
    return this.getGatewaySlotListUseCase.execute(getGatewaySlotListDto);
  }
}

