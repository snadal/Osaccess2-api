import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { OmnilockListCardsResponseDto } from 'src/modules/integrations/omnilock/modules/card/use-cases/omnilock-list-cards/omnilock-list-cards.dto';
import { OmnilockListCardsDto } from 'src/modules/integrations/omnilock/modules/card/use-cases/omnilock-list-cards/omnilock-list-cards.dto';
import { OmnilockListCardsUseCase } from 'src/modules/integrations/omnilock/modules/card/use-cases/omnilock-list-cards/omnilock-list-cards.use-case';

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
