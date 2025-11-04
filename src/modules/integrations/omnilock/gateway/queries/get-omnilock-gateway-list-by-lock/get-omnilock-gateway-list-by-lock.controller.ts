import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

import { GetOmnilockGatewayListByLockResponseDto } from '../../../common/omnilock-build-response';
import { GetOmnilockGatewayListByLockDto } from './get-omnilock-gateway-list-by-lock.dto';
import { GetOmnilockGatewayListByLockUseCase } from './get-omnilock-gateway-list-by-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayListByLockController {
  constructor(
    private readonly getOmnilockGatewayListByLockUseCase: GetOmnilockGatewayListByLockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/gateway/list-by-lock')
  async getGatewayListByLock(
    @Query() getOmnilockGatewayListByLockDto: GetOmnilockGatewayListByLockDto,
  ): Promise<{ data: GetOmnilockGatewayListByLockResponseDto }> {
    return this.getOmnilockGatewayListByLockUseCase.execute(
      getOmnilockGatewayListByLockDto,
    );
  }
}
