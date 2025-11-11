import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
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

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
