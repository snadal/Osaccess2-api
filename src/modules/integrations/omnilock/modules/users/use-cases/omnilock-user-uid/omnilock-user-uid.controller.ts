import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockUserUidDto,
  OmnilockUserUidResponseDto,
} from './omnilock-user-uid.dto';
import { OmnilockUserUidUseCase } from './omnilock-user-uid.use-case';

@SwaggerDecorator('Integrations - Omnilock - User')
@Controller()
export class OmnilockUserUidController {
  constructor(
    private readonly omnilockUserUidUseCase: OmnilockUserUidUseCase,
  ) {}

  @Get('integrations/omnilock/user/uid')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'Get Omnilock user uid (Root only)',
    description:
      'Proxies Omnilock GET user/uid. Query: optional `clientId`, `clientSecret`, `token`. Uses tenant credentials when omitted.',
  })
  async omnilockUserUid(
    @Query() omnilockUserUidDto: OmnilockUserUidDto,
  ): Promise<{ data: OmnilockUserUidResponseDto }> {
    return this.omnilockUserUidUseCase.execute(omnilockUserUidDto);
  }
}
