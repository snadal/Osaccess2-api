import { Body, Controller, Delete, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import {
  UpkeyDeleteOmnilockLockPasswordDto,
  UpkeyDeleteOmnilockLockPasswordResponseDto,
} from './upkey-delete-omnilock-lock-password.dto';
import { UpkeyDeleteOmnilockLockPasswordUseCase } from './upkey-delete-omnilock-lock-password.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyDeleteOmnilockLockPasswordController {
  constructor(
    private readonly upkeyDeleteOmnilockLockPasswordUseCase: UpkeyDeleteOmnilockLockPasswordUseCase,
  ) {}

  @Version('1')
  @Delete('extensions/upkey/omnilock/locks/passwords')
  @ApiOperation({
    summary: 'Delete an Omnilock keyboard password',
    description:
      'Proxies Omnilock DELETE password. Body: `lockId`, `keyboardPwdId`, optional `type`. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`.',
  })
  async upkeyDeleteOmnilockLockPassword(
    @Body() dto: UpkeyDeleteOmnilockLockPasswordDto,
  ): Promise<
    CommonSingleResponseDto<UpkeyDeleteOmnilockLockPasswordResponseDto>
  > {
    return this.upkeyDeleteOmnilockLockPasswordUseCase.execute(dto);
  }
}
