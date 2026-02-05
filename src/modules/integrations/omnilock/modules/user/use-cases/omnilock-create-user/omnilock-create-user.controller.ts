import { Body, Controller, Post, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockCreateUserDto,
  OmnilockCreateUserResponseDto,
} from './omnilock-create-user.dto';
import { OmnilockCreateUserUseCase } from './omnilock-create-user.use-case';

@SwaggerDecorator('Integrations - Omnilock - User')
@Controller()
export class OmnilockCreateUserController {
  constructor(
    private readonly omnilockCreateUserUseCase: OmnilockCreateUserUseCase,
  ) {}

  @Post('integrations/omnilock/user/register')
  @Version('1')
  async createUser(
    @Body() omnilockCreateUserDto: OmnilockCreateUserDto,
  ): Promise<{ data: OmnilockCreateUserResponseDto }> {
    return this.omnilockCreateUserUseCase.execute(omnilockCreateUserDto);
  }
}
