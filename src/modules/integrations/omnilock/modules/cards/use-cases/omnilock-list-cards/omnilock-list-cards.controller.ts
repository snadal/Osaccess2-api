import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockListCardsDto,
  OmnilockListCardsResponseDto,
} from './omnilock-list-cards.dto';
import { OmnilockListCardsUseCase } from './omnilock-list-cards.use-case';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class OmnilockListCardsController {
  constructor(
    private readonly omnilockListCardsUseCase: OmnilockListCardsUseCase,
  ) {}

  @Get('integrations/omnilock/card/list')
  @Version('1')
  @RequireRights('debugTools.omnilock.list')
  @ApiOperation({
    summary: 'List Omnilock cards for a lock (Root only)',
  })
  async listCards(
    @Query() omnilockListCardsDto: OmnilockListCardsDto,
  ): Promise<{ data: OmnilockListCardsResponseDto }> {
    return this.omnilockListCardsUseCase.execute(omnilockListCardsDto);
  }
}
