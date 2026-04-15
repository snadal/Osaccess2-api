import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreatePinCodeDto } from './create-pin-code.dto';
import { CreatePinCodeUseCase } from './create-pin-code.use-case';

@SwaggerDecorator('Core - AccessKeys - Pin Codes')
@Controller()
export class CreatePinCodeController {
  constructor(private readonly createPinCodeUseCase: CreatePinCodeUseCase) {}

  @Post('access-keys/pin-codes')
  @Version('1')
  @ApiOperation({
    summary: 'Create pin code',
  })
  async createPinCode(
    @Body() createPinCodeDto: CreatePinCodeDto,
  ): Promise<any> {
    return await this.createPinCodeUseCase.execute(createPinCodeDto);
  }
}
