import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetGatewaySlotListDto } from 'src/modules/core/gateway-slot/queries/get-gateway-slot-list/get-gateway-slot-list.dto';
import { GetGatewaySlotListUseCase } from 'src/modules/core/gateway-slot/queries/get-gateway-slot-list/get-gateway-slot-list.user-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class GetGatewaySlotListController {
  constructor(
    private readonly getGatewaySlotListUseCase: GetGatewaySlotListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/gateway-slots')
  async getGatewaySlotList(
    @Query() getGatewaySlotListDto: GetGatewaySlotListDto,
  ): Promise<any> {
    return this.getGatewaySlotListUseCase.execute(getGatewaySlotListDto);
  }
}
