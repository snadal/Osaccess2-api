import { Body, Controller, Post, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockCreatePasswordDto,
  OmnilockCreatePasswordResponseDto,
} from './omnilock-create-password.dto';
import { OmnilockCreatePasswordUseCase } from './omnilock-create-password.use-case';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class OmnilockCreatePasswordController {
  constructor(
    private readonly omnilockCreatePasswordUseCase: OmnilockCreatePasswordUseCase,
  ) {}

  @Post('integrations/omnilock/passwords')
  @Version('1')
  async createPassword(
    @Body() omnilockCreatePasswordDto: OmnilockCreatePasswordDto,
  ): Promise<{ data: OmnilockCreatePasswordResponseDto }> {
    return this.omnilockCreatePasswordUseCase.execute(
      omnilockCreatePasswordDto,
    );
  }
}
