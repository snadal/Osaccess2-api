import { Body, Controller, Delete, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  OmnilockDeleteUserDto,
  OmnilockDeleteUserResponseDto,
} from './omnilock-delete-user.dto';
import { OmnilockDeleteUserUseCase } from './omnilock-delete-user.use-case';

@SwaggerDecorator('Integrations - Omnilock - User')
@Controller()
export class OmnilockDeleteUserController {
  constructor(
    private readonly omnilockDeleteUserUseCase: OmnilockDeleteUserUseCase,
  ) {}

  @Delete('integrations/omnilock/user/delete')
  @Version('1')
  async deleteUser(
    @Body() omnilockDeleteUserDto: OmnilockDeleteUserDto,
  ): Promise<{ data: OmnilockDeleteUserResponseDto }> {
    return this.omnilockDeleteUserUseCase.execute(omnilockDeleteUserDto);
  }
}
