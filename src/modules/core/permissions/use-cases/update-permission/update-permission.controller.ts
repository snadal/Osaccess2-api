import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { UpdatePermissionDto } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.dto';
import { UpdatePermissionUseCase } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class UpdatePermissionController {
  constructor(
    private readonly updatePermissionUseCase: UpdatePermissionUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/permissions/:id')
  async updatePermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ): Promise<any> {
    updatePermissionDto.id = id;
    return await this.updatePermissionUseCase.execute(updatePermissionDto);
  }
}
