import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetGatewayListDto } from 'src/modules/core/gateway/queries/get-gateway-list/get-gateway-list.dto';
import { GetGatewayListUseCase } from 'src/modules/core/gateway/queries/get-gateway-list/get-gateway-list.user-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class GetGatewayListController {
  constructor(private readonly getGatewayListUseCase: GetGatewayListUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/gateways')
  async getGatewayList(
    @Query() getGatewayListDto: GetGatewayListDto,
  ): Promise<any> {
    return this.getGatewayListUseCase.execute(getGatewayListDto);
  }
}
