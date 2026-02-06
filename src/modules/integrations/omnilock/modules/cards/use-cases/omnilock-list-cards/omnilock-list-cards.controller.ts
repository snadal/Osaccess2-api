import { Controller, Get, Query, Version } from '@nestjs/common';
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
  async listCards(
    @Query() omnilockListCardsDto: OmnilockListCardsDto,
  ): Promise<{ data: OmnilockListCardsResponseDto }> {
    return this.omnilockListCardsUseCase.execute(omnilockListCardsDto);
  }
}
