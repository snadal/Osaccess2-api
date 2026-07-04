import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockListGatewaysByLockDto,
  OmnilockListGatewaysByLockResponseDto,
} from './omnilock-list-gateways-by-lock.dto';
import { OmnilockListGatewaysByLockUseCase } from './omnilock-list-gateways-by-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class OmnilockListGatewaysByLockController {
  constructor(
    private readonly omnilockListGatewaysByLockUseCase: OmnilockListGatewaysByLockUseCase,
  ) {}

  @Get('integrations/omnilock/gateway/listByLock')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'List Omnilock gateways by lock with RSSI (Root only)',
  })
  async omnilockListGatewaysByLock(
    @Query() dto: OmnilockListGatewaysByLockDto,
  ): Promise<{ data: OmnilockListGatewaysByLockResponseDto }> {
    return this.omnilockListGatewaysByLockUseCase.execute(dto);
  }
}
