import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
