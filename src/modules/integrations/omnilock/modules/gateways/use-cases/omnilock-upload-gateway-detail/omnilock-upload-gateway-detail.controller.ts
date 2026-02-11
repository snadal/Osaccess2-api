import { Body, Controller, Post, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockUploadGatewayDetailDto,
  OmnilockUploadGatewayDetailResponseDto,
} from './omnilock-upload-gateway-detail.dto';
import { OmnilockUploadGatewayDetailUseCase } from './omnilock-upload-gateway-detail.use-case';

@SwaggerDecorator('Integrations - Omnilock - Gateway')
@Controller()
export class OmnilockUploadGatewayDetailController {
  constructor(
    private readonly omnilockUploadGatewayDetailUseCase: OmnilockUploadGatewayDetailUseCase,
  ) {}

  @Post('integrations/omnilock/gateway/upload-detail')
  @Version('1')
  async uploadGatewayDetail(
    @Body() dto: OmnilockUploadGatewayDetailDto,
  ): Promise<{ data: OmnilockUploadGatewayDetailResponseDto }> {
    return this.omnilockUploadGatewayDetailUseCase.execute(dto);
  }
}
