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

import { DeleteSpaceTagDto } from './delete-space-tag.dto';
import { DeleteSpaceTagUseCase } from './delete-space-tag.use-case';

@SwaggerDecorator('Core - Space Tags')
@Controller()
export class DeleteSpaceTagController {
  constructor(private readonly deleteSpaceTagUseCase: DeleteSpaceTagUseCase) {}

  @Delete('space-tags/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.delete')
  @ApiOperation({
    summary: 'Delete space tag by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteSpaceTagById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteSpaceTagDto: DeleteSpaceTagDto = { id };
    return await this.deleteSpaceTagUseCase.execute(deleteSpaceTagDto);
  }
}
