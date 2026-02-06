import { Controller, Get, Query, Version } from '@nestjs/common';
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
  async omnilockGetLockDetail(
    @Query() omnilockGetLockDetailDto: OmnilockGetLockDetailDto,
  ): Promise<{ data: OmnilockGetLockDetailResponseDto }> {
    return await this.omnilockGetLockDetailUseCase.execute(
      omnilockGetLockDetailDto,
    );
  }
}
