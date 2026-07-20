import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockListLockHistoryDto,
  OmnilockListLockHistoryResponseDto,
} from './omnilock-list-lock-history.dto';
import { OmnilockListLockHistoryUseCase } from './omnilock-list-lock-history.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockListLockHistoryController {
  constructor(
    private readonly omnilockListLockHistoryUseCase: OmnilockListLockHistoryUseCase,
  ) {}

  @Get('integrations/omnilock/lock/history')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'List Omnilock lock history records (Root only)',
    description:
      'Proxies Omnilock GET lock/history. Query: `ID` (lock id), optional `pageNo`, `pageSize`, `clientId`, `token`.',
  })
  async omnilockListLockHistory(
    @Query() dto: OmnilockListLockHistoryDto,
  ): Promise<{ data: OmnilockListLockHistoryResponseDto }> {
    return this.omnilockListLockHistoryUseCase.execute(dto);
  }
}
