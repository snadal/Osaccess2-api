import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockGetLockDetailDto,
  OmnilockGetLockDetailResponseDto,
} from './omnilock-get-lock-detail.dto';
import { OmnilockGetLockDetailUseCase } from './omnilock-get-lock-detail.use-case';

@SwaggerDecorator('Integrations - Omnilock - Lock')
@Controller()
export class OmnilockGetLockDetailController {
  constructor(
    private readonly omnilockGetLockDetailUseCase: OmnilockGetLockDetailUseCase,
  ) {}

  @Get('integrations/omnilock/lock/detail')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'Get Omnilock lock detail by ID (Root only)',
    description:
      'Proxies Omnilock GET lock/detail using tenant credentials. Requires Root role.',
  })
  async omnilockGetLockDetail(
    @Query() omnilockGetLockDetailDto: OmnilockGetLockDetailDto,
  ): Promise<{ data: OmnilockGetLockDetailResponseDto }> {
    return await this.omnilockGetLockDetailUseCase.execute(
      omnilockGetLockDetailDto,
    );
  }
}
