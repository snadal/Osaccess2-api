import { Controller, Delete, Param } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { DeletePermissionUseCase } from 'src/modules/core/permission/commands/delete-permission/delete-permission.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class DeletePermissionController {
  constructor(
    private readonly deletePermissionUseCase: DeletePermissionUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/permissions/:id')
  async deletePermission(
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    const deletePermissionDto = { id: parseInt(id) };
    return await this.deletePermissionUseCase.execute(deletePermissionDto);
  }
}
