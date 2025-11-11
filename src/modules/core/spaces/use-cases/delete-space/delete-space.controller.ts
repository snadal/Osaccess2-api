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

import { DeleteSpaceUseCase } from './delete-space.use-case';

@SwaggerDecorator('Core - Spaces')
@Controller()
export class DeleteSpaceController {
  constructor(private readonly deleteSpaceUseCase: DeleteSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('spaces/:id')
  @Version('1')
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
