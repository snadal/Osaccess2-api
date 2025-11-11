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

import { DeleteCardReaderUseCase } from './delete-card-reader.use-case';

@SwaggerDecorator('Core - CardReaders')
@Controller()
export class DeleteCardReaderController {
  constructor(
    private readonly deleteCardReaderUseCase: DeleteCardReaderUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('card-readers/:id')
  @Version('1')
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
