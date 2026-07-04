import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockListLocksDto,
  OmnilockListLocksResponseDto,
} from './omnilock-list-locks.dto';
import { OmnilockListLocksUseCase } from './omnilock-list-locks.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockListLocksController {
  constructor(
    private readonly omnilockListLocksUseCase: OmnilockListLocksUseCase,
  ) {}

  @Get('integrations/omnilock/lock/list')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'List Omnilock locks (Root only)',
    description:
      'Proxies Omnilock GET lock/list using tenant credentials. Requires Root role.',
  })
  async omnilockListLocks(
    @Query() omnilockListLocksDto: OmnilockListLocksDto,
  ): Promise<{ data: OmnilockListLocksResponseDto }> {
    return this.omnilockListLocksUseCase.execute(omnilockListLocksDto);
  }
}
