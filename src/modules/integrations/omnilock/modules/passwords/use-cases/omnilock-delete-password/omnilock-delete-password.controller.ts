import { Body, Controller, Delete, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockDeletePasswordDto,
  OmnilockDeletePasswordResponseDto,
} from './omnilock-delete-password.dto';
import { OmnilockDeletePasswordUseCase } from './omnilock-delete-password.use-case';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class OmnilockDeletePasswordController {
  constructor(
    private readonly omnilockDeletePasswordUseCase: OmnilockDeletePasswordUseCase,
  ) {}

  @Delete('integrations/omnilock/passwords')
  @Version('1')
  async deletePassword(
    @Body() omnilockDeletePasswordDto: OmnilockDeletePasswordDto,
  ): Promise<{ data: OmnilockDeletePasswordResponseDto }> {
    return this.omnilockDeletePasswordUseCase.execute(
      omnilockDeletePasswordDto,
    );
  }
}
