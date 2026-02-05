import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockGatewayInitializedResponseData } from '../../../shared/omnilock-build-response';
import { GetOmnilockGatewayInitializedDto } from './get-omnilock-gateway-initialized.dto';
import { GetOmnilockGatewayInitializedUseCase } from './get-omnilock-gateway-initialized.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class GetOmnilockGatewayInitializedController {
  constructor(
    private readonly getOmnilockGatewayInitializedUseCase: GetOmnilockGatewayInitializedUseCase,
  ) {}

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
