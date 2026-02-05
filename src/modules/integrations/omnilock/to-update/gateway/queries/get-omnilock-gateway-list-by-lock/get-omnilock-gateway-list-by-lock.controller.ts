import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockGatewayListByLockResponseDto } from '../../../shared/omnilock-build-response';
import { GetOmnilockGatewayListByLockDto } from './get-omnilock-gateway-list-by-lock.dto';
import { GetOmnilockGatewayListByLockUseCase } from './get-omnilock-gateway-list-by-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayListByLockController {
  constructor(
    private readonly getOmnilockGatewayListByLockUseCase: GetOmnilockGatewayListByLockUseCase,
  ) {}

  @Get('integrations/omnilock/gateway/list-by-lock')
  @Version('1')
  async getGatewayListByLock(
    @Query() getOmnilockGatewayListByLockDto: GetOmnilockGatewayListByLockDto,
  ): Promise<{ data: GetOmnilockGatewayListByLockResponseDto }> {
    return this.getOmnilockGatewayListByLockUseCase.execute(
      getOmnilockGatewayListByLockDto,
    );
  }
}
