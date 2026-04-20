import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { CreateGatewaySlotDto } from './create-gateway-slot.dto';
import { CreateGatewaySlotUseCase } from './create-gateway-slot.use-case';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class CreateGatewaySlotController {
  constructor(
    private readonly createGatewaySlotUseCase: CreateGatewaySlotUseCase,
  ) {}

  @Post('gateway-slots')
  @Version('1')
  @ApiOperation({
    summary: 'Create gateway slot',
  })
  async createGatewaySlot(
    @Body() createGatewaySlotDto: CreateGatewaySlotDto,
  ): Promise<CommonSingleResponseDto<GatewaySlot>> {
    return await this.createGatewaySlotUseCase.execute(createGatewaySlotDto);
  }
}
