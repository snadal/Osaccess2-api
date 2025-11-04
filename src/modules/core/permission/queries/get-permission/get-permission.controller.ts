import { Controller, Get, Param, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetPermissionDto } from 'src/modules/core/permission/queries/get-permission/get-permission.dto';
import { GetPermissionUseCase } from 'src/modules/core/permission/queries/get-permission/get-permission.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class GetPermissionController {
  constructor(private readonly getPermissionUseCase: GetPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/permissions/:id')
  async getPermissionById(
    @Param('id') id: string,
    @Query() getPermissionDto: GetPermissionDto,
  ): Promise<any> {
    getPermissionDto.id = parseInt(id);
    return await this.getPermissionUseCase.execute(getPermissionDto);
  }
}
