import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockGatewayListByLockDto } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-list-by-lock/get-omnilock-gateway-list-by-lock.dto';
import { GetOmnilockGatewayListByLockUseCase } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-list-by-lock/get-omnilock-gateway-list-by-lock.use-case';

@SwaggerDecorator('Service - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayListByLockController {
  constructor(
    private readonly getOmnilockGatewayListByLockUseCase: GetOmnilockGatewayListByLockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/services/omnilock/gateway/list-by-lock')
  async getGatewayByLock(
    @Query() getOmnilockGatewayListByLockDto: GetOmnilockGatewayListByLockDto,
  ): Promise<any> {
    return this.getOmnilockGatewayListByLockUseCase.execute(
      getOmnilockGatewayListByLockDto,
    );
  }
}
