import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockGatewayLockDto } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.dto';
import { GetOmnilockGatewayLockUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.use-case';

import { GetOmnilockGatewayLocksResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayLockController {
  constructor(
    private readonly getOmnilockGatewayLockUseCase: GetOmnilockGatewayLockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/gateway/locks')
  async getGatewayLocks(
    @Query() getOmnilockGatewayLockDto: GetOmnilockGatewayLockDto,
  ): Promise<{ data: GetOmnilockGatewayLocksResponseData }> {
    return this.getOmnilockGatewayLockUseCase.execute(
      getOmnilockGatewayLockDto,
    );
  }
}
