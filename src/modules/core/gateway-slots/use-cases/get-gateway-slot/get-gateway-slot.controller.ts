import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { GetGatewaySlotDto } from './get-gateway-slot.dto';
import { GetGatewaySlotUseCase } from './get-gateway-slot.use-case';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class GetGatewaySlotController {
  constructor(private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('gateway-slots/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get gateway slot by ID' })
  async getGatewaySlotById(
    @Param('id') id: number,
    @Query() getGatewaySlotDto: GetGatewaySlotDto,
  ): Promise<CommonSingleResponseDto<GatewaySlot>> {
    getGatewaySlotDto.id = Number(id);
    return await this.getGatewaySlotUseCase.execute(getGatewaySlotDto);
  }
}
