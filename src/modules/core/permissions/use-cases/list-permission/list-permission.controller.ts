import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { ListPermissionDto } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.dto';
import { ListPermissionUseCase } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class ListPermissionController {
  constructor(private readonly listPermissionUseCase: ListPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('permissions')
  @Version('1')
  @ApiOperation({
    summary: 'Get a list of permissions',
  })
  async listPermission(
    @Query() listPermissionDto: ListPermissionDto,
  ): Promise<any> {
    return await this.listPermissionUseCase.execute(listPermissionDto);
  }
}
