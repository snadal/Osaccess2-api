import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetPermissionListUseCase } from './get-permission-list.use-case';
import { GetPermissionListDto } from './get-permission-list.dto';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class GetPermissionListController {
  constructor(
    private readonly getPermissionListUseCase: GetPermissionListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('permissions')
  async getPermissionList(@Query() getPermissionListDto: GetPermissionListDto) {
    return await this.getPermissionListUseCase.execute(getPermissionListDto);
  }
}
