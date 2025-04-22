import { Controller, Get, Injectable, Query, UseGuards } from '@nestjs/common';
import { GetGatewayListUseCase } from './get-gateway-list.user-case';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetGatewayListDto } from './get-gateway-list.dto';

@Controller('gateway')
export class GetGatewayListController {
  constructor(private readonly getGatewayListUseCase: GetGatewayListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getGatewayList(@Query() getGatewayListDto: GetGatewayListDto) {
    return this.getGatewayListUseCase.execute(getGatewayListDto);
  }
}


