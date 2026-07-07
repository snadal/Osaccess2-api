import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyGetOmnilockGatewayIsInitializedDto,
  UpkeyGetOmnilockGatewayIsInitializedResponseDto,
} from './upkey-get-omnilock-gateway-is-initialized.dto';
import { UpkeyGetOmnilockGatewayIsInitializedUseCase } from './upkey-get-omnilock-gateway-is-initialized.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetOmnilockGatewayIsInitializedController {
  constructor(
    private readonly upkeyGetOmnilockGatewayIsInitializedUseCase: UpkeyGetOmnilockGatewayIsInitializedUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/gateways/initialized')
  @ApiOperation({
    summary: 'Check if an Omnilock gateway is initialized',
    description:
      'Proxies Omnilock GET gateway/initialized. Requires `x-tenant-id`, user JWT or `x-api-key`, Upkey `x-upkey-api-key`; query `MAC`.',
  })
  async upkeyGetOmnilockGatewayIsInitialized(
    @Query() dto: UpkeyGetOmnilockGatewayIsInitializedDto,
  ): Promise<{ data: UpkeyGetOmnilockGatewayIsInitializedResponseDto }> {
    return this.upkeyGetOmnilockGatewayIsInitializedUseCase.execute(dto);
  }
}
