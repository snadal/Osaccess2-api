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

import { DeleteSpaceGroupDto } from './delete-space-group.dto';
import { DeleteSpaceGroupUseCase } from './delete-space-group.use-case';

@SwaggerDecorator('Core - Space Groups')
@Controller()
export class DeleteSpaceGroupController {
  constructor(
    private readonly deleteSpaceGroupUseCase: DeleteSpaceGroupUseCase,
  ) {}

  @Delete('space-groups/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.delete')
  @ApiOperation({
    summary: 'Delete space group by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteSpaceGroupById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteSpaceGroupDto: DeleteSpaceGroupDto = { id };
    return await this.deleteSpaceGroupUseCase.execute(deleteSpaceGroupDto);
  }
}
