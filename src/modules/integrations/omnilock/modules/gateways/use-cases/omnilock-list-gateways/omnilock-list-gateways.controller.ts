import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockListGatewaysDto,
  OmnilockListGatewaysResponseDto,
} from './omnilock-list-gateways.dto';
import { OmnilockListGatewaysUseCase } from './omnilock-list-gateways.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class OmnilockListGatewaysController {
  constructor(
    private readonly omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase,
  ) {}

  @Get('integrations/omnilock/gateway/list')
  @Version('1')
  async omnilockListGateways(
    @Query() omnilockListGatewaysDto: OmnilockListGatewaysDto,
  ): Promise<{ data: OmnilockListGatewaysResponseDto }> {
    return this.omnilockListGatewaysUseCase.execute(omnilockListGatewaysDto);
  }
}
