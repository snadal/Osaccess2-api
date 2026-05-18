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

import { DeleteAccessKeyDto } from './delete-access-key.dto';
import { DeleteAccessKeyUseCase } from './delete-access-key.use-case';

@SwaggerDecorator('Core - AccessKeys')
@Controller()
export class DeleteAccessKeyController {
  constructor(
    private readonly deleteAccessKeyUseCase: DeleteAccessKeyUseCase,
  ) {}

  @Delete('access-keys/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessKey(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessKeyDto: DeleteAccessKeyDto = { id };
    return await this.deleteAccessKeyUseCase.execute(deleteAccessKeyDto);
  }
}
