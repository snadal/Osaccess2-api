import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockGatewayInitializedResponseData } from '../../../common/omnilock-build-response';
import { GetOmnilockGatewayInitializedDto } from './get-omnilock-gateway-initialized.dto';
import { GetOmnilockGatewayInitializedUseCase } from './get-omnilock-gateway-initialized.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayInitializedController {
  constructor(
    private readonly getOmnilockGatewayInitializedUseCase: GetOmnilockGatewayInitializedUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/gateway/initialized')
  @Version('1')
  async getGatewayInitialized(
    @Query() getOmnilockGatewayInitializedDto: GetOmnilockGatewayInitializedDto,
  ): Promise<{ data: GetOmnilockGatewayInitializedResponseData }> {
    return this.getOmnilockGatewayInitializedUseCase.execute(
      getOmnilockGatewayInitializedDto,
    );
  }
}
