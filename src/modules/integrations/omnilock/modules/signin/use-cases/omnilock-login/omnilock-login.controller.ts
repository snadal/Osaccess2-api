import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockLoginDto,
  OmnilockLoginResponseDto,
} from './omnilock-login.dto';
import { OmnilockLoginUseCase } from './omnilock-login.use-case';

@SwaggerDecorator('Integrations - Omnilock - Signin')
@Controller()
export class OmnilockLoginController {
  constructor(private readonly omnilockLoginUseCase: OmnilockLoginUseCase) {}

  @Get('integrations/omnilock/signin/token')
  @Version('1')
  async login(
    @Query() omnilockLoginDto: OmnilockLoginDto,
  ): Promise<{ data: OmnilockLoginResponseDto }> {
    return this.omnilockLoginUseCase.execute(omnilockLoginDto);
  }
}
