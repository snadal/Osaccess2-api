import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetOmnilockGatewayListByLockUseCase } from './get-omnilock-gateway-list-by-lock.use-case';
import { GetOmnilockGatewayListByLockDto } from './get-omnilock-gateway-list-by-lock.dto';

@ApiTags('service - Omnilock')
@Controller('services/omnilock/gateway/list-by-lock')
export class GetOmnilockGatewayListByLockController {
  constructor(
    private readonly getOmnilockGatewayListByLockUseCase: GetOmnilockGatewayListByLockUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getGatewayByLock(
    @Query() getOmnilockGatewayListByLockDto: GetOmnilockGatewayListByLockDto,
  ): Promise<any> {
    return this.getOmnilockGatewayListByLockUseCase.execute(
      getOmnilockGatewayListByLockDto,
    );
  }
}
