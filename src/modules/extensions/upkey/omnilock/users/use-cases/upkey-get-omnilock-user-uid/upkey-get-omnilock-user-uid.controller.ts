import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import type { UpkeyGetOmnilockUserUidResponseDto } from './upkey-get-omnilock-user-uid.dto';
import { UpkeyGetOmnilockUserUidUseCase } from './upkey-get-omnilock-user-uid.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetOmnilockUserUidController {
  constructor(
    private readonly upkeyGetOmnilockUserUidUseCase: UpkeyGetOmnilockUserUidUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/user/uid')
  @ApiOperation({
    summary: 'Get Omnilock user uid',
    description:
      'Proxies Omnilock GET user/uid using tenant credentials. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyGetOmnilockUserUid(): Promise<{
    data: UpkeyGetOmnilockUserUidResponseDto;
  }> {
    return this.upkeyGetOmnilockUserUidUseCase.execute();
  }
}
