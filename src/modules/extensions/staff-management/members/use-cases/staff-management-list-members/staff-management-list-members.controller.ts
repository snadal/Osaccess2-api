import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { StaffManagementListMembersDto } from './staff-management-list-members.dto';
import { StaffManagementListMembersUseCase } from './staff-management-list-members.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListMembersController {
  constructor(
    private readonly staffManagementListMembersUseCase: StaffManagementListMembersUseCase,
  ) {}

  @Version('1')
  @Get('extensions/staff-management/members')
  async listStaffMembers(
    @Query() dto: StaffManagementListMembersDto,
  ): Promise<any> {
    return await this.staffManagementListMembersUseCase.execute(dto);
  }
}
