import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetGatewaySlotListUseCase } from './get-gateway-slot-list.user-case';
import { GetGatewaySlotListDto } from './get-gateway-slot-list.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
