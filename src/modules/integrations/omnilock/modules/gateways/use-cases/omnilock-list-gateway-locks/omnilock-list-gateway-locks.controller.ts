import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockListGatewayLocksDto,
  OmnilockListGatewayLocksResponseDto,
} from './omnilock-list-gateway-locks.dto';
import { OmnilockListGatewayLocksUseCase } from './omnilock-list-gateway-locks.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class OmnilockListGatewayLocksController {
  constructor(
    private readonly omnilockListGatewayLocksUseCase: OmnilockListGatewayLocksUseCase,
  ) {}

  @Get('integrations/omnilock/gateway/locks')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'List Omnilock locks for a gateway with RSSI (Root only)',
  })
  async omnilockListGatewayLocks(
    @Query() omnilockListGatewayLocksDto: OmnilockListGatewayLocksDto,
  ): Promise<{ data: OmnilockListGatewayLocksResponseDto }> {
    return this.omnilockListGatewayLocksUseCase.execute(
      omnilockListGatewayLocksDto,
    );
  }
}
