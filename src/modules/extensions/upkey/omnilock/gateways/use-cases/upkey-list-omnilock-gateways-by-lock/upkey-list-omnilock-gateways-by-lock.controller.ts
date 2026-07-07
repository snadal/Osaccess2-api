import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyListOmnilockGatewaysByLockDto,
  UpkeyListOmnilockGatewaysByLockResponseDto,
} from './upkey-list-omnilock-gateways-by-lock.dto';
import { UpkeyListOmnilockGatewaysByLockUseCase } from './upkey-list-omnilock-gateways-by-lock.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyListOmnilockGatewaysByLockController {
  constructor(
    private readonly upkeyListOmnilockGatewaysByLockUseCase: UpkeyListOmnilockGatewaysByLockUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/gateways/by-lock')
  @ApiOperation({
    summary: 'List Omnilock gateways by lock',
    description:
      'Proxies Omnilock GET gateway/listByLock. Requires `x-tenant-id`, user JWT or `x-api-key`, Upkey `x-upkey-api-key`; query `lockId`.',
  })
  async upkeyListOmnilockGatewaysByLock(
    @Query() dto: UpkeyListOmnilockGatewaysByLockDto,
  ): Promise<{ data: UpkeyListOmnilockGatewaysByLockResponseDto }> {
    return this.upkeyListOmnilockGatewaysByLockUseCase.execute(dto);
  }
}
