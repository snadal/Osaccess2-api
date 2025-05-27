import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetGatewayListUseCase } from './get-gateway-list.user-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetGatewayListDto } from './get-gateway-list.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class GetGatewayListController {
  constructor(private readonly getGatewayListUseCase: GetGatewayListUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('gateways')
  async getGatewayList(@Query() getGatewayListDto: GetGatewayListDto) {
    return this.getGatewayListUseCase.execute(getGatewayListDto);
  }
}
