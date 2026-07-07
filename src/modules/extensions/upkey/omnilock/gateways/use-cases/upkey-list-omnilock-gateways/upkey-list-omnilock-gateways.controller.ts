import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyListOmnilockGatewaysDto,
  UpkeyListOmnilockGatewaysResponseDto,
} from './upkey-list-omnilock-gateways.dto';
import { UpkeyListOmnilockGatewaysUseCase } from './upkey-list-omnilock-gateways.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyListOmnilockGatewaysController {
  constructor(
    private readonly upkeyListOmnilockGatewaysUseCase: UpkeyListOmnilockGatewaysUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/gateways')
  @ApiOperation({
    summary: 'List Omnilock gateways',
    description:
      'Proxies Omnilock GET gateway/list. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyListOmnilockGateways(
    @Query() dto: UpkeyListOmnilockGatewaysDto,
  ): Promise<{ data: UpkeyListOmnilockGatewaysResponseDto }> {
    return this.upkeyListOmnilockGatewaysUseCase.execute(dto);
  }
}
