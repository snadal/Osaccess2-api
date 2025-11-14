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

import { DeleteSubSpaceDto } from './delete-sub-space.dto';
import { DeleteSubSpaceUseCase } from './delete-sub-space.use-case';

@SwaggerDecorator('Core - SubSpaces')
@Controller()
export class DeleteSubSpaceController {
  constructor(private readonly deleteSubSpaceUseCase: DeleteSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('sub-spaces/:id')
  @Version('1')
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
