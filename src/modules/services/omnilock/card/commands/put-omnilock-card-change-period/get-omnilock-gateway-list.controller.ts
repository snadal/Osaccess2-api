import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetOmnilockGatewayListUseCase } from './get-omnilock-gateway-list.use-case';
import { GetOmnilockGatewayListDto } from './get-omnilock-gateway-list.dto';

@ApiTags('service - Omnilock')
@Controller('services/omnilock/gateway/list')
export class GetOmnilockGatewayListController {
  constructor(
    private readonly getOmnilockGatewayListUseCase: GetOmnilockGatewayListUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getGatewayList(
    @Query() getOmnilockGatewayListDto: GetOmnilockGatewayListDto,
  ): Promise<any> {
    return this.getOmnilockGatewayListUseCase.execute(
      getOmnilockGatewayListDto,
    );
  }
}
