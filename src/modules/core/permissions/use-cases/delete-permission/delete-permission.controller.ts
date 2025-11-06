import {
  Controller,
  Delete,
  HttpCode,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto/common-response.dto';

import { DeletePermissionDto } from './delete-permission.dto';
import { DeletePermissionUseCase } from './delete-permission.use-case';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class DeletePermissionController {
  constructor(
    private readonly deletePermissionUseCase: DeletePermissionUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('permissions/:id')
  @Version('1')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Delete permission by ID',
  })
  async deletePermissionById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deletePermissionDto: DeletePermissionDto = { id };
    return await this.deletePermissionUseCase.execute(deletePermissionDto);
  }
}
