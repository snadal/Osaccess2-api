import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreatePinCodeOnlineDto } from './create-pin-code-online.dto';
import { CreatePinCodeOnlineUseCase } from './create-pin-code-online.use-case';

@SwaggerDecorator('Core - AccessKeys - Pin Codes')
@Controller()
export class CreatePinCodeOnlineController {
  constructor(
    private readonly createPinCodeOnlineUseCase: CreatePinCodeOnlineUseCase,
  ) {}

  @Post('access-keys/pin-code-online')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create pin code',
  })
  async createPinCode(
    @Body() createPinCodeOnlineDto: CreatePinCodeOnlineDto,
  ): Promise<any> {
    return await this.createPinCodeOnlineUseCase.execute(
      createPinCodeOnlineDto,
    );
  }
}
