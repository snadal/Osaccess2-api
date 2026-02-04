import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeletePinCodeDto } from './delete-pin-code.dto';
import { DeletePinCodeUseCase } from './delete-pin-code.use-case';

@SwaggerDecorator('Core - Keys - Pin Codes')
@Controller()
export class DeletePinCodeController {
  constructor(private readonly deletePinCodeUseCase: DeletePinCodeUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('keys/pin-codes/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete pin code by id',
  })
  @HttpCode(HttpStatus.OK)
  async deletePinCode(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deletePinCodeDto: DeletePinCodeDto = { id };
    return await this.deletePinCodeUseCase.execute(deletePinCodeDto);
  }
}
