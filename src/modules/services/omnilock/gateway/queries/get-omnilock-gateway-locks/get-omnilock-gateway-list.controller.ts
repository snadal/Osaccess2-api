import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetOmnilockGatewayLockDto } from './get-omnilock-gateway-list.dto';
import { GetOmnilockGatewayLockUseCase } from './get-omnilock-gateway-list.use-case';

@ApiTags('service - Omnilock')
@Controller('services/omnilock/gateway/locks')
export class GetOmnilockGatewayLockController {
  constructor(
    private readonly getOmnilockGatewayLockUseCase: GetOmnilockGatewayLockUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getGatewayLocks(
    @Query() getOmnilockGatewayLockDto: GetOmnilockGatewayLockDto,
  ): Promise<any> {
    return this.getOmnilockGatewayLockUseCase.execute(
      getOmnilockGatewayLockDto,
    );
  }
}
