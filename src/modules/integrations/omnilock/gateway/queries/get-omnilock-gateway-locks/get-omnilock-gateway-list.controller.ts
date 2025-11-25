import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockGatewayLockDto } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.dto';
import { GetOmnilockGatewayLockUseCase } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-locks/get-omnilock-gateway-list.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockGatewayLocksResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayLockController {
  constructor(
    private readonly getOmnilockGatewayLockUseCase: GetOmnilockGatewayLockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
