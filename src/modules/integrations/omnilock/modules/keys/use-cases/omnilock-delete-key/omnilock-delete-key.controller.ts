import { Body, Controller, Delete, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockDeleteKeyDto,
  OmnilockDeleteKeyResponseDto,
} from './omnilock-delete-key.dto';
import { OmnilockDeleteKeyUseCase } from './omnilock-delete-key.use-case';

@SwaggerDecorator('Integrations - Omnilock - Key')
@Controller()
export class OmnilockDeleteKeyController {
  constructor(
    private readonly omnilockDeleteKeyUseCase: OmnilockDeleteKeyUseCase,
  ) {}

  @Delete('integrations/omnilock/key/delete')
  @Version('1')
  async omnilockDeleteKey(
    @Body() omnilockDeleteKeyDto: OmnilockDeleteKeyDto,
  ): Promise<{ data: OmnilockDeleteKeyResponseDto }> {
    return this.omnilockDeleteKeyUseCase.execute(omnilockDeleteKeyDto);
  }
}
