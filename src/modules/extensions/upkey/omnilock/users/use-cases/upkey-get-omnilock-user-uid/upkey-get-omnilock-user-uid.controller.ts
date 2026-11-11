import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyGuestAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import type { UpkeyGetOmnilockUserUidResponseDto } from './upkey-get-omnilock-user-uid.dto';
import { UpkeyGetOmnilockUserUidUseCase } from './upkey-get-omnilock-user-uid.use-case';

@UpkeyGuestAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetOmnilockUserUidController {
  constructor(
    private readonly upkeyGetOmnilockUserUidUseCase: UpkeyGetOmnilockUserUidUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/user/uid')
  @ApiOperation({
    summary: 'Get the tenant Omnilock master uid',
    description:
      'Proxies Omnilock GET user/uid with the tenant master account. The uid does not depend on a user token. Requires `x-tenant-id` and `x-upkey-api-key`.',
  })
  async upkeyGetOmnilockUserUid(): Promise<{
    data: UpkeyGetOmnilockUserUidResponseDto;
  }> {
    return this.upkeyGetOmnilockUserUidUseCase.execute();
  }
}
