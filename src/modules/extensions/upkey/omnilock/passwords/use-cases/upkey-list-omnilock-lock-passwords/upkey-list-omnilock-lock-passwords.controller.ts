import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyListOmnilockLockPasswordsDto,
  UpkeyListOmnilockLockPasswordsResponseDto,
} from './upkey-list-omnilock-lock-passwords.dto';
import { UpkeyListOmnilockLockPasswordsUseCase } from './upkey-list-omnilock-lock-passwords.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyListOmnilockLockPasswordsController {
  constructor(
    private readonly upkeyListOmnilockLockPasswordsUseCase: UpkeyListOmnilockLockPasswordsUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/locks/passwords')
  @ApiOperation({
    summary: 'List Omnilock keyboard passwords for a lock',
    description:
      'Proxies Omnilock GET lock/passwords. Requires `x-tenant-id`, user JWT or `x-api-key`, Upkey `x-upkey-api-key`; query `lockId`.',
  })
  async upkeyListOmnilockLockPasswords(
    @Query() dto: UpkeyListOmnilockLockPasswordsDto,
  ): Promise<{ data: UpkeyListOmnilockLockPasswordsResponseDto }> {
    return this.upkeyListOmnilockLockPasswordsUseCase.execute(dto);
  }
}
