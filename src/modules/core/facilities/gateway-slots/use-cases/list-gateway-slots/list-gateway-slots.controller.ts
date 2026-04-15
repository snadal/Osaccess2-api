import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { ListGatewaySlotsDto } from './list-gateway-slots.dto';
import { ListGatewaySlotsUseCase } from './list-gateway-slots.use-case';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class ListGatewaySlotsController {
  constructor(
    private readonly listGatewaySlotsUseCase: ListGatewaySlotsUseCase,
  ) {}

  @Get('gateway-slots')
  @Version('1')
  @ApiOperation({
    summary: 'Get gateway slot list',
  })
  async listGatewaySlots(
    @Query() listGatewaySlotsDto: ListGatewaySlotsDto,
  ): Promise<CommonListResponseDto<GatewaySlot>> {
    return this.listGatewaySlotsUseCase.execute(listGatewaySlotsDto);
  }
}
