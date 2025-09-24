import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeletePermissionDto } from './delete-permission.dto';
import { DeletePermissionUseCase } from './delete-permission.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
    @Body() deletePermissionDto: DeletePermissionDto,
  ): Promise<{ message: string }> {
    deletePermissionDto.id = parseInt(id);
    return await this.deletePermissionUseCase.execute(deletePermissionDto);
  }
}
