import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CreatePinCodeDto } from './create-pin-code.dto';
import { CreatePinCodeUseCase } from './create-pin-code.use-case';

@SwaggerDecorator('Core - Keys - Pin Codes')
@Controller()
export class CreatePinCodeController {
  constructor(private readonly createPinCodeUseCase: CreatePinCodeUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('keys/pin-codes')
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
