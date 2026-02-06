import { Body, Controller, Post, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockCreateCardDto,
  OmnilockCreateCardResponseDto,
} from './omnilock-create-card.dto';
import { OmnilockCreateCardUseCase } from './omnilock-create-card.use-case';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class OmnilockCreateCardController {
  constructor(
    private readonly omnilockCreateCardUseCase: OmnilockCreateCardUseCase,
  ) {}

  @Post('integrations/omnilock/cards')
  @Version('1')
  async createCard(
    @Body() omnilockCreateCardDto: OmnilockCreateCardDto,
  ): Promise<{ data: OmnilockCreateCardResponseDto }> {
    return this.omnilockCreateCardUseCase.execute(omnilockCreateCardDto);
  }
}
