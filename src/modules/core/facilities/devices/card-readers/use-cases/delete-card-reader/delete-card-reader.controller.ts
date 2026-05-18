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

import { DeleteCardReaderUseCase } from './delete-card-reader.use-case';

@SwaggerDecorator('Core - CardReaders')
@Controller()
export class DeleteCardReaderController {
  constructor(
    private readonly deleteCardReaderUseCase: DeleteCardReaderUseCase,
  ) {}

  @Delete('card-readers/:id')
  @Version('1')
  @RequireRights('facilities.devices.delete')
  @ApiOperation({
    summary: 'Delete card reader by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteCardReader(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteCardReaderDto = { id };
    return await this.deleteCardReaderUseCase.execute(deleteCardReaderDto);
  }
}
