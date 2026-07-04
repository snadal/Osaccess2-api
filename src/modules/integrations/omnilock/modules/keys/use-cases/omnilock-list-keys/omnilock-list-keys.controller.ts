import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockListKeysDto,
  OmnilockListKeysResponseDto,
} from './omnilock-list-keys.dto';
import { OmnilockListKeysUseCase } from './omnilock-list-keys.use-case';

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class OmnilockListKeysController {
  constructor(
    private readonly omnilockListKeysUseCase: OmnilockListKeysUseCase,
  ) {}

  @Get('integrations/omnilock/key/list')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'List Omnilock ekeys for a lock (Root only)',
    description:
      'Proxies Omnilock GET key/list using tenant credentials. Requires Root role.',
  })
  async omnilockListKeys(
    @Query() omnilockListKeysDto: OmnilockListKeysDto,
  ): Promise<{ data: OmnilockListKeysResponseDto }> {
    return this.omnilockListKeysUseCase.execute(omnilockListKeysDto);
  }
}
