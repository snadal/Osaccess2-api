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

import { DeleteSpaceUseCase } from './delete-space.use-case';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class DeleteSpaceController {
  constructor(private readonly deleteSpaceUseCase: DeleteSpaceUseCase) {}

  @Delete('spaces/:id')
  @Version('1')
  @RequireRights('facilities.infrastructure.delete')
  @ApiOperation({
    summary: 'Delete space by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteSpace(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteSpaceDto = { id };
    return await this.deleteSpaceUseCase.execute(deleteSpaceDto);
  }
}
