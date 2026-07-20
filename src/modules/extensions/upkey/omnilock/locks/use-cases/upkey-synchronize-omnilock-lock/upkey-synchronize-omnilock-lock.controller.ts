import { Body, Controller, Put, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  UpkeySynchronizeOmnilockLockDto,
  UpkeySynchronizeOmnilockLockResponseDto,
} from './upkey-synchronize-omnilock-lock.dto';
import { UpkeySynchronizeOmnilockLockUseCase } from './upkey-synchronize-omnilock-lock.use-case';

@UpkeyAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeySynchronizeOmnilockLockController {
  constructor(
    private readonly upkeySynchronizeOmnilockLockUseCase: UpkeySynchronizeOmnilockLockUseCase,
  ) {}

  @Version('1')
  @Put('extensions/upkey/omnilock/locks/synchronize')
  @ApiOperation({
    summary: 'Synchronize Omnilock lock operation records',
    description:
      'Proxies Omnilock PUT lock/synchronize. Requires `x-tenant-id`, user JWT or `x-api-key`, and Upkey `x-upkey-api-key`. Body: `lockId`, `records[]`.',
  })
  async upkeySynchronizeOmnilockLock(
    @Body() dto: UpkeySynchronizeOmnilockLockDto,
  ): Promise<{ data: UpkeySynchronizeOmnilockLockResponseDto }> {
    return this.upkeySynchronizeOmnilockLockUseCase.execute(dto);
  }
}
