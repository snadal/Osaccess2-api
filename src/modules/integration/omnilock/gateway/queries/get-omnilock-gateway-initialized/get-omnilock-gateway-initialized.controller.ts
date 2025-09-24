import { Controller, Get, Query } from '@nestjs/common';
import { GetOmnilockGatewayInitializedDto } from './get-omnilock-gateway-initialized.dto';
import { GetOmnilockGatewayInitializedUseCase } from './get-omnilock-gateway-initialized.use-case';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
