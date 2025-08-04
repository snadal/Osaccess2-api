import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetGatewaySlotDto } from './get-gateway-slot.dto';
import { GetGatewaySlotUseCase } from './get-gateway-slot.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GatewaySlot } from '../../entities/gateway-slot.entity';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class GetGatewaySlotController {
  constructor(private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/gateway-slots/:id')
  async getGatewaySlotById(
    @Param('id') id: number,
    @Query() getGatewaySlotDto: GetGatewaySlotDto,
  ): Promise<GatewaySlot> {
    getGatewaySlotDto.id = id;
    return await this.getGatewaySlotUseCase.execute(getGatewaySlotDto);
  }
}
