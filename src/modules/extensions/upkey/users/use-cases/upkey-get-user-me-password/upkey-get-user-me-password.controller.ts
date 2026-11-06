import { Controller, Get, Request, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { UpkeyGetUserMePasswordResponseDto } from './upkey-get-user-me-password.dto';
import { UpkeyGetUserMePasswordUseCase } from './upkey-get-user-me-password.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetUserMePasswordController {
  constructor(
    private readonly upkeyGetUserMePasswordUseCase: UpkeyGetUserMePasswordUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/users/me/password')
  @ApiOperation({
    summary: 'Get the authenticated user Upkey password as MD5',
    description:
      'Returns the MD5 hex of the caller Omnilock/Upkey password. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`. The plaintext password is not returned.',
  })
  async upkeyGetUserMePassword(
    @Request() req: { user: { id: number } },
  ): Promise<CommonSingleResponseDto<UpkeyGetUserMePasswordResponseDto>> {
    return this.upkeyGetUserMePasswordUseCase.execute({
      userId: req.user.id,
    });
  }
}
