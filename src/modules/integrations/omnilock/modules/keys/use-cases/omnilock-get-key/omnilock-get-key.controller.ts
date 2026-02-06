import { Body, Controller, Get, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockGetKeyDto,
  OmnilockGetKeyResponseDto,
} from './omnilock-get-key.dto';
import { OmnilockGetKeyUseCase } from './omnilock-get-key.use-case';

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class OmnilockGetKeyController {
  constructor(private readonly omnilockGetKeyUseCase: OmnilockGetKeyUseCase) {}

  @Get('integrations/omnilock/key/get')
  @Version('1')
  async omnilockGetKey(
    @Body() omnilockGetKeyDto: OmnilockGetKeyDto,
  ): Promise<{ data: OmnilockGetKeyResponseDto }> {
    return this.omnilockGetKeyUseCase.execute(omnilockGetKeyDto);
  }
}
