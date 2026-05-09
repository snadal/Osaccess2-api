import { Controller, Get, Query, Version } from '@nestjs/common';
import { Role } from 'src/modules/core/iam/roles/entities/roles.entity';
import { ListRolesDto } from 'src/modules/core/iam/roles/use-cases/list-roles/list-roles.dto';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffListRolesUseCase } from './staff-list-roles.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffListRolesController {
  constructor(
    private readonly staffListRolesUseCase: StaffListRolesUseCase,
  ) {}

  @Get('extensions/staff/roles')
  @Version('1')
  async listStaffRoles(
    @Query() dto: ListRolesDto,
  ): Promise<CommonListResponseDto<Role>> {
    return this.staffListRolesUseCase.execute(dto);
  }
}
