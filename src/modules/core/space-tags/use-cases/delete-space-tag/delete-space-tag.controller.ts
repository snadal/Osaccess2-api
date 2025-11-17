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

import { DeleteSpaceTagDto } from './delete-space-tag.dto';
import { DeleteSpaceTagUseCase } from './delete-space-tag.use-case';

@SwaggerDecorator('Core - Space Tags')
@Controller()
export class DeleteSpaceTagController {
  constructor(private readonly deleteSpaceTagUseCase: DeleteSpaceTagUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('space-tags/:id')
  @Version('1')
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
