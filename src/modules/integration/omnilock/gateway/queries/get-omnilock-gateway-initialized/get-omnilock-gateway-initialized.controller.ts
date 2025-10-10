import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockGatewayInitializedDto } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-initialized/get-omnilock-gateway-initialized.dto';
import { GetOmnilockGatewayInitializedUseCase } from 'src/modules/integration/omnilock/gateway/queries/get-omnilock-gateway-initialized/get-omnilock-gateway-initialized.use-case';

@SwaggerDecorator('Service - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayInitializedController {
  constructor(
    private readonly getOmnilockGatewayInitializedUseCase: GetOmnilockGatewayInitializedUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/services/omnilock/gateway/initialized')
  async getGatewayinitialized(
    @Query() getOmnilockGatewayInitializedDto: GetOmnilockGatewayInitializedDto,
  ): Promise<any> {
    return this.getOmnilockGatewayInitializedUseCase.execute(
      getOmnilockGatewayInitializedDto,
    );
  }
}
