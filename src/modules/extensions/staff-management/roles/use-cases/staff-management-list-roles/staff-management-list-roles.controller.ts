import { Controller, Get, Query, Version } from '@nestjs/common';
import { Role } from 'src/modules/core/iam/roles/entities/roles.entity';
import { ListRolesDto } from 'src/modules/core/iam/roles/use-cases/list-roles/list-roles.dto';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListRolesUseCase } from './staff-management-list-roles.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListRolesController {
  constructor(
    private readonly staffManagementListRolesUseCase: StaffManagementListRolesUseCase,
  ) {}

  @Get('extensions/staff-management/roles')
  @Version('1')
  async listStaffManagementRoles(
    @Query() dto: ListRolesDto,
  ): Promise<CommonListResponseDto<Role>> {
    return this.staffManagementListRolesUseCase.execute(dto);
  }
}
