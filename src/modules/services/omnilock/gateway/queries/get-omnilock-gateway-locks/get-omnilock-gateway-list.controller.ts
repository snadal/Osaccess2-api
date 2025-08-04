import { Controller, Get, Query } from '@nestjs/common';
import { GetOmnilockGatewayLockDto } from './get-omnilock-gateway-list.dto';
import { GetOmnilockGatewayLockUseCase } from './get-omnilock-gateway-list.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';

@SwaggerDecorator('Service - Omnilock - Gateway')
@Controller('services/omnilock/gateway/locks')
export class GetOmnilockGatewayLockController {
  constructor(
    private readonly getOmnilockGatewayLockUseCase: GetOmnilockGatewayLockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/services/omnilock/gateway/locks')
  async getGatewayLocks(
    @Query() getOmnilockGatewayLockDto: GetOmnilockGatewayLockDto,
  ): Promise<any> {
    return this.getOmnilockGatewayLockUseCase.execute(
      getOmnilockGatewayLockDto,
    );
  }
}
