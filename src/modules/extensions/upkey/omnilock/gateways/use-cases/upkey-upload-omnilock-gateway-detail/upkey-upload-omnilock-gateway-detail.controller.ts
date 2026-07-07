import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyUploadOmnilockGatewayDetailDto,
  UpkeyUploadOmnilockGatewayDetailResponseDto,
} from './upkey-upload-omnilock-gateway-detail.dto';
import { UpkeyUploadOmnilockGatewayDetailUseCase } from './upkey-upload-omnilock-gateway-detail.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyUploadOmnilockGatewayDetailController {
  constructor(
    private readonly upkeyUploadOmnilockGatewayDetailUseCase: UpkeyUploadOmnilockGatewayDetailUseCase,
  ) {}

  @Version('1')
  @Post('extensions/upkey/omnilock/gateways/upload-detail')
  @ApiOperation({
    summary: 'Upload Omnilock gateway detail',
    description:
      'Proxies Omnilock POST gateway/uploadDetail. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyUploadOmnilockGatewayDetail(
    @Body() dto: UpkeyUploadOmnilockGatewayDetailDto,
  ): Promise<{ data: UpkeyUploadOmnilockGatewayDetailResponseDto }> {
    return this.upkeyUploadOmnilockGatewayDetailUseCase.execute(dto);
  }
}
