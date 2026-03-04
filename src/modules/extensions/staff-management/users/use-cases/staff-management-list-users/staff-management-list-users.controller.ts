import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { StaffManagementListUsersDto } from './staff-management-list-users.dto';
import { StaffManagementListUsersUseCase } from './staff-management-list-users.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListUsersController {
  constructor(
    private readonly staffManagementListUsersUseCase: StaffManagementListUsersUseCase,
  ) {}

  @Version('1')
  @Get('extensions/staff-management/users')
  async listStaffUsers(
    @Query() dto: StaffManagementListUsersDto,
  ): Promise<any> {
    return await this.staffManagementListUsersUseCase.execute(dto);
  }
}
