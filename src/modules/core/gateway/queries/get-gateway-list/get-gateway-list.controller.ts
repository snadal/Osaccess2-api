import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetGatewayListUseCase } from './get-gateway-list.user-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetGatewayListDto } from './get-gateway-list.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class GetGatewayListController {
  constructor(private readonly getGatewayListUseCase: GetGatewayListUseCase) {}

  @Roles(API_USER_ROLE_ENUM.ANY)
  @Get('gateways')
  async getGatewayList(@Query() getGatewayListDto: GetGatewayListDto) {
    return this.getGatewayListUseCase.execute(getGatewayListDto);
  }
}
