import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyGuestAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import type { UpkeyGetOmnilockUserPasswordResponseDto } from './upkey-get-omnilock-user-password.dto';
import { UpkeyGetOmnilockUserPasswordUseCase } from './upkey-get-omnilock-user-password.use-case';

@UpkeyGuestAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetOmnilockUserPasswordController {
  constructor(
    private readonly upkeyGetOmnilockUserPasswordUseCase: UpkeyGetOmnilockUserPasswordUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/user/password')
  @ApiOperation({
    summary: 'Get the tenant Omnilock master password as MD5',
    description:
      'Returns the MD5 hex of the tenant master Omnilock password. The value does not depend on a user token. Requires `x-tenant-id` and `x-upkey-api-key`. The plaintext password is not returned.',
  })
  async upkeyGetOmnilockUserPassword(): Promise<{
    data: UpkeyGetOmnilockUserPasswordResponseDto;
  }> {
    return this.upkeyGetOmnilockUserPasswordUseCase.execute();
  }
}
