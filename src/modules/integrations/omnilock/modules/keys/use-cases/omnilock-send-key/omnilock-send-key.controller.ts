import { Body, Controller, Put, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockSendKeyDto,
  OmnilockSendKeyResponseDto,
} from './omnilock-send-key.dto';
import { OmnilockSendKeyUseCase } from './omnilock-send-key.use-case';

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class OmnilockSendKeyController {
  constructor(
    private readonly omnilockSendKeyUseCase: OmnilockSendKeyUseCase,
  ) {}

  @Put('integrations/omnilock/key/send')
  @Version('1')
  async omnilockSendKey(
    @Body() omnilockSendKeyDto: OmnilockSendKeyDto,
  ): Promise<{ data: OmnilockSendKeyResponseDto }> {
    return this.omnilockSendKeyUseCase.execute(omnilockSendKeyDto);
  }
}
