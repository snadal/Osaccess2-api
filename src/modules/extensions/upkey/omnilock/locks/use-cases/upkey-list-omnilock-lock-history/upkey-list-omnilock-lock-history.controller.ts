import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeyListOmnilockLockHistoryDto,
  UpkeyListOmnilockLockHistoryResponseDto,
} from './upkey-list-omnilock-lock-history.dto';
import { UpkeyListOmnilockLockHistoryUseCase } from './upkey-list-omnilock-lock-history.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyListOmnilockLockHistoryController {
  constructor(
    private readonly upkeyListOmnilockLockHistoryUseCase: UpkeyListOmnilockLockHistoryUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/omnilock/locks/history')
  @ApiOperation({
    summary: 'List Omnilock lock history records',
    description:
      'Proxies Omnilock GET lock/history. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`. Query: `lockId`, optional `pageNo`, `pageSize`.',
  })
  async upkeyListOmnilockLockHistory(
    @Query() dto: UpkeyListOmnilockLockHistoryDto,
  ): Promise<{ data: UpkeyListOmnilockLockHistoryResponseDto }> {
    return this.upkeyListOmnilockLockHistoryUseCase.execute(dto);
  }
}
