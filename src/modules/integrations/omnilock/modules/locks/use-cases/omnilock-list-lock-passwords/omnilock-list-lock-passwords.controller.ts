import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockListLockPasswordsDto,
  OmnilockListLockPasswordsResponseDto,
} from './omnilock-list-lock-passwords.dto';
import { OmnilockListLockPasswordsUseCase } from './omnilock-list-lock-passwords.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockListLockPasswordsController {
  constructor(
    private readonly omnilockListLockPasswordsUseCase: OmnilockListLockPasswordsUseCase,
  ) {}

  @Get('integrations/omnilock/lock/passwords')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'List Omnilock passwords for a lock (Root only)',
  })
  async omnilockListLockPasswords(
    @Query() dto: OmnilockListLockPasswordsDto,
  ): Promise<{ data: OmnilockListLockPasswordsResponseDto }> {
    return this.omnilockListLockPasswordsUseCase.execute(dto);
  }
}
