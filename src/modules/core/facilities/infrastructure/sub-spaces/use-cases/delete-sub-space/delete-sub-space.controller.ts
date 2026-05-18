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

import { DeleteSubSpaceDto } from './delete-sub-space.dto';
import { DeleteSubSpaceUseCase } from './delete-sub-space.use-case';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class DeleteSubSpaceController {
  constructor(private readonly deleteSubSpaceUseCase: DeleteSubSpaceUseCase) {}

  @Delete('sub-spaces/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.delete')
  @ApiOperation({
    summary: 'Delete sub-space by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteSubSpaceById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteSubSpaceDto: DeleteSubSpaceDto = { id };
    return await this.deleteSubSpaceUseCase.execute(deleteSubSpaceDto);
  }
}
