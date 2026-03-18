import { Controller, Get, Query, Version } from '@nestjs/common';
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
  async omnilockListGatewayLocks(
    @Query() omnilockListGatewayLocksDto: OmnilockListGatewayLocksDto,
  ): Promise<{ data: OmnilockListGatewayLocksResponseDto }> {
    return this.omnilockListGatewayLocksUseCase.execute(
      omnilockListGatewayLocksDto,
    );
  }
}
