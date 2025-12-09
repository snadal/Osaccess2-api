import { Controller, Delete, Param, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteRoleDto } from './delete-role.dto';
import { DeleteRoleUseCase } from './delete-role.use-case';

@SwaggerDecorator('Core - Roles')
@Controller()
export class DeleteRoleController {
  constructor(private readonly deleteRoleUseCase: DeleteRoleUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('roles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete role by ID',
  })
  async deleteRole(@Param('id') id: number): Promise<CommonDeleteResponseDto> {
    const deleteRoleDto: DeleteRoleDto = { id: Number(id) };
    return await this.deleteRoleUseCase.execute(deleteRoleDto);
  }
}
