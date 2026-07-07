import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyListOmnilockGatewayLocksDto,
  UpkeyListOmnilockGatewayLocksResponseDto,
} from './upkey-list-omnilock-gateway-locks.dto';
import { UpkeyListOmnilockGatewayLocksUseCase } from './upkey-list-omnilock-gateway-locks.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyListOmnilockGatewayLocksController {
  constructor(
    private readonly upkeyListOmnilockGatewayLocksUseCase: UpkeyListOmnilockGatewayLocksUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/gateways/locks')
  @ApiOperation({
    summary: 'List locks for an Omnilock gateway',
    description:
      'Proxies Omnilock GET gateway/locks. Requires `x-tenant-id`, user JWT or `x-api-key`, Upkey `x-upkey-api-key`; query `gateway`, optional pagination.',
  })
  async upkeyListOmnilockGatewayLocks(
    @Query() dto: UpkeyListOmnilockGatewayLocksDto,
  ): Promise<{ data: UpkeyListOmnilockGatewayLocksResponseDto }> {
    return this.upkeyListOmnilockGatewayLocksUseCase.execute(dto);
  }
}
