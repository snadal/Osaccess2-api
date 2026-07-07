import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import type { UpkeyGetLockInitializeParamsResponseDto } from './upkey-get-lock-initialize-params.dto';
import { UpkeyGetLockInitializeParamsUseCase } from './upkey-get-lock-initialize-params.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetLockInitializeParamsController {
  constructor(
    private readonly upkeyGetLockInitializeParamsUseCase: UpkeyGetLockInitializeParamsUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/locks/initialize-params')
  @ApiOperation({
    summary: 'Get lock initialize params for Upkey',
    description:
      'Returns `hotelInfo` and `cardEncoderSectors` from tenant Omnilock data (same as GET /v1/locks/params). Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyGetLockInitializeParams(): Promise<
    CommonSingleResponseDto<UpkeyGetLockInitializeParamsResponseDto>
  > {
    return this.upkeyGetLockInitializeParamsUseCase.execute();
  }
}
