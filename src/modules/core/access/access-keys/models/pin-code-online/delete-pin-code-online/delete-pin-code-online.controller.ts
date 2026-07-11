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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeletePinCodeOnlineDto } from './delete-pin-code-online.dto';
import { DeletePinCodeOnlineUseCase } from './delete-pin-code-online.use-case';

@SwaggerDecorator('Core - AccessKeys - Pin Codes')
@Controller()
export class DeletePinCodeOnlineController {
  constructor(
    private readonly deletePinCodeOnlineUseCase: DeletePinCodeOnlineUseCase,
  ) {}

  @Delete('access-keys/pin-code-online/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete pin code by id',
  })
  @HttpCode(HttpStatus.OK)
  async deletePinCode(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deletePinCodeOnlineDto: DeletePinCodeOnlineDto = { id };
    return await this.deletePinCodeOnlineUseCase.execute(
      deletePinCodeOnlineDto,
    );
  }
}
