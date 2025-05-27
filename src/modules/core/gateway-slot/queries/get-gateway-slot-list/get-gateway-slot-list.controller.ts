import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetGatewaySlotListUseCase } from './get-gateway-slot-list.user-case';
import { GetGatewaySlotListDto } from './get-gateway-slot-list.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - GatewaySlots')
@Controller()
export class GetGatewaySlotListController {
  constructor(
    private readonly getGatewaySlotListUseCase: GetGatewaySlotListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('gateway-slots')
  async getGatewaySlotList(
    @Query() getGatewaySlotListDto: GetGatewaySlotListDto,
  ) {
    return this.getGatewaySlotListUseCase.execute(getGatewaySlotListDto);
  }
}
