import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockGetGatewayIsInitializedDto,
  OmnilockGetGatewayIsInitializedResponseDto,
} from './omnilock-get-gateway-is-initialized.dto';
import { OmnilockGetGatewayIsInitializedUseCase } from './omnilock-get-gateway-is-initialized.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class OmnilockGetGatewayIsInitializedController {
  constructor(
    private readonly omnilockGetGatewayIsInitializedUseCase: OmnilockGetGatewayIsInitializedUseCase,
  ) {}

  @Get('integrations/omnilock/gateway/initialized')
  @Version('1')
  async getGatewayIsInitialized(
    @Query() dto: OmnilockGetGatewayIsInitializedDto,
  ): Promise<{ data: OmnilockGetGatewayIsInitializedResponseDto }> {
    return this.omnilockGetGatewayIsInitializedUseCase.execute(dto);
  }
}
