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

import { DeleteAccessGroupDto } from './delete-access-group.dto';
import { DeleteAccessGroupUseCase } from './delete-access-group.use-case';

@SwaggerDecorator('Core - Access Groups')
@Controller()
export class DeleteAccessGroupController {
  constructor(
    private readonly deleteAccessGroupUseCase: DeleteAccessGroupUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('access-groups/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete access group by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessGroupById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessGroupDto: DeleteAccessGroupDto = { id };
    return await this.deleteAccessGroupUseCase.execute(deleteAccessGroupDto);
  }
}

