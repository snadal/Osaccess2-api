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

import { DeletePinCodeOfflineDto } from './delete-pin-code-offline.dto';
import { DeletePinCodeOfflineUseCase } from './delete-pin-code-offline.use-case';

@SwaggerDecorator('Core - AccessKeys - Pin Code Offline')
@Controller()
export class DeletePinCodeOfflineController {
  constructor(
    private readonly deletePinCodeOfflineUseCase: DeletePinCodeOfflineUseCase,
  ) {}

  @Delete('access-keys/pin-code-offline/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete pin code offline by id',
  })
  @HttpCode(HttpStatus.OK)
  async deletePinCodeOffline(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deletePinCodeOfflineDto: DeletePinCodeOfflineDto = { id };
    return await this.deletePinCodeOfflineUseCase.execute(
      deletePinCodeOfflineDto,
    );
  }
}
