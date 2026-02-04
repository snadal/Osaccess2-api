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
