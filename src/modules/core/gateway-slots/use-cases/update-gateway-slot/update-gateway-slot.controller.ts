import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { GatewaySlot } from '../../entities/gateway-slot.entity';
import { UpdateGatewaySlotDto } from './update-gateway-slot.dto';
import { UpdateGatewaySlotUseCase } from './update-gateway-slot.use-case';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class UpdateGatewaySlotController {
  constructor(
    private readonly updateGatewaySlotUseCase: UpdateGatewaySlotUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('gateway-slots/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update gateway slot by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateGatewaySlotById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateGatewaySlotDto: UpdateGatewaySlotDto,
  ): Promise<CommonSingleResponseDto<GatewaySlot>> {
    updateGatewaySlotDto.id = id;
    return await this.updateGatewaySlotUseCase.execute(updateGatewaySlotDto);
  }
}
