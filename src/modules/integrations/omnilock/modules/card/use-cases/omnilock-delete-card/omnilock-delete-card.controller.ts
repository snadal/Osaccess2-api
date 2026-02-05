import { Body, Controller, Delete, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockDeleteCardResponseDto,
  OmnilockDeleteCardDto,
} from './omnilock-delete-card.dto';
import { OmnilockDeleteCardUseCase } from './omnilock-delete-card.use-case';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class OmnilockDeleteCardController {
  constructor(
    private readonly omnilockDeleteCardUseCase: OmnilockDeleteCardUseCase,
  ) {}

  @Delete('integrations/omnilock/card/delete')
  @Version('1')
  async deleteOmnilockCard(
    @Body() omnilockDeleteCardDto: OmnilockDeleteCardDto,
  ): Promise<{ data: OmnilockDeleteCardResponseDto }> {
    return {
      data: await this.omnilockDeleteCardUseCase.execute(omnilockDeleteCardDto),
    };
  }
}
