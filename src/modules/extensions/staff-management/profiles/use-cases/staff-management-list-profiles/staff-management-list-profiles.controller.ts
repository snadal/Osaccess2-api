import { Controller, Get, Query, Version } from '@nestjs/common';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { ListProfilesDto } from 'src/modules/core/profiles/use-cases/list-profiles/list-profiles.dto';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListProfilesUseCase } from './staff-management-list-profiles.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListProfilesController {
  constructor(
    private readonly staffManagementListProfilesUseCase: StaffManagementListProfilesUseCase,
  ) {}

  @Get('extensions/staff-management/profiles')
  @Version('1')
  async listStaffManagementProfiles(
    @Query() dto: ListProfilesDto,
  ): Promise<CommonListResponseDto<Profile>> {
    return this.staffManagementListProfilesUseCase.execute(dto);
  }
}
