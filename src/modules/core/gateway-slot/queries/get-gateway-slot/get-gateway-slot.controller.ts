import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetGatewaySlotDto } from 'src/modules/core/gateway-slot/queries/get-gateway-slot/get-gateway-slot.dto';
import { GetGatewaySlotUseCase } from 'src/modules/core/gateway-slot/queries/get-gateway-slot/get-gateway-slot.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
