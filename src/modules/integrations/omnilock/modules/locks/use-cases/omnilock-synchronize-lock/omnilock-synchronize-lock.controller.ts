import { Body, Controller, Put, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockSynchronizeLockDto,
  OmnilockSynchronizeLockResponseDto,
} from './omnilock-synchronize-lock.dto';
import { OmnilockSynchronizeLockUseCase } from './omnilock-synchronize-lock.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockSynchronizeLockController {
  constructor(
    private readonly omnilockSynchronizeLockUseCase: OmnilockSynchronizeLockUseCase,
  ) {}

  @Put('integrations/omnilock/lock/synchronize')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'Synchronize Omnilock lock operation records (Root only)',
    description:
      'Proxies Omnilock PUT lock/synchronize. Body: `ID`, `records[]` (serialized as JSON string to Omnilock).',
  })
  async omnilockSynchronizeLock(
    @Body() dto: OmnilockSynchronizeLockDto,
  ): Promise<{ data: OmnilockSynchronizeLockResponseDto }> {
    return this.omnilockSynchronizeLockUseCase.execute(dto);
  }
}
