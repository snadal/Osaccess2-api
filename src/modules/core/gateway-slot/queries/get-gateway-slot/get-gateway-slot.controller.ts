import { Controller, Get, Param, Query } from '@nestjs/common';
import { GetGatewaySlotDto } from './get-gateway-slot.dto';
import { GetGatewaySlotUseCase } from './get-gateway-slot.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class GetGatewaySlotController {
  constructor(private readonly getGatewaySlotUseCase: GetGatewaySlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/gateway-slots/:id')
  async getGatewaySlotById(
    @Param('id') id: number,
    @Query() getGatewaySlotDto: GetGatewaySlotDto,
  ): Promise<any> {
    getGatewaySlotDto.id = id;
    return await this.getGatewaySlotUseCase.execute(getGatewaySlotDto);
  }
}
