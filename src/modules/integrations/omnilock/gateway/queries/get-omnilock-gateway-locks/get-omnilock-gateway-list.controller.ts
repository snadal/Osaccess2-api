import { Controller, Get, Query, Version } from '@nestjs/common';
import { GetOmnilockGatewayLockDto } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.dto';
import { GetOmnilockGatewayLockUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockGatewayLocksResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayLockController {
  constructor(
    private readonly getOmnilockGatewayLockUseCase: GetOmnilockGatewayLockUseCase,
  ) {}

  @Get('integrations/omnilock/gateway/locks')
  @Version('1')
  async getGatewayLocks(
    @Query() getOmnilockGatewayLockDto: GetOmnilockGatewayLockDto,
  ): Promise<{ data: GetOmnilockGatewayLocksResponseData }> {
    return this.getOmnilockGatewayLockUseCase.execute(
      getOmnilockGatewayLockDto,
    );
  }
}
