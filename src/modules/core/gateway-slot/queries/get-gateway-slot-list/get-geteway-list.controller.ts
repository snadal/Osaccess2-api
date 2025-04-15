import { Controller, Get, Injectable, Query, UseGuards } from '@nestjs/common';
import { GetGatewaySlotListUseCase } from './get-gateway-list.user-case';
import { GetGatewaySlotListDto } from './get-gateway.dto';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';

@Controller('gateway-slot')
export class GatewaySlotService {
  constructor(
    private readonly getGatewaySlotListUseCase: GetGatewaySlotListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getGatewaySlotList(@Query() getGatewaySlotListDto: GetGatewaySlotListDto) {
    return this.getGatewaySlotListUseCase.execute(getGatewaySlotListDto);
  }
}

