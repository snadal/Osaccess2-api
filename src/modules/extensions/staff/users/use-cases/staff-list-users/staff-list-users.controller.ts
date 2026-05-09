import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { StaffListUsersDto } from './staff-list-users.dto';
import { StaffListUsersUseCase } from './staff-list-users.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffListUsersController {
  constructor(
    private readonly staffListUsersUseCase: StaffListUsersUseCase,
  ) {}

  @Version('1')
  @Get('extensions/staff/users')
  async listStaffUsers(
    @Query() dto: StaffListUsersDto,
  ): Promise<any> {
    return await this.staffListUsersUseCase.execute(dto);
  }
}
