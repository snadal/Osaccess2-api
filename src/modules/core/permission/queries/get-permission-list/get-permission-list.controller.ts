import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { GetPermissionListDto } from 'src/modules/core/permission/queries/get-permission-list/get-permission-list.dto';
import { GetPermissionListUseCase } from 'src/modules/core/permission/queries/get-permission-list/get-permission-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class GetPermissionListController {
  constructor(
    private readonly getPermissionListUseCase: GetPermissionListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/permissions')
  async getPermissionList(
    @Query() getPermissionListDto: GetPermissionListDto,
  ): Promise<any> {
    return await this.getPermissionListUseCase.execute(getPermissionListDto);
  }
}
