import { Controller, Get, Query, Version } from '@nestjs/common';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { ListAccessProfilesDto } from 'src/modules/core/access/access-profiles/use-cases/list-access-profiles/list-access-profiles.dto';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListAccessProfilesUseCase } from './staff-management-list-access-profiles.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListAccessProfilesController {
  constructor(
    private readonly staffManagementListAccessProfilesUseCase: StaffManagementListAccessProfilesUseCase,
  ) {}

  @Get('extensions/staff-management/access-profiles')
  @Version('1')
  async listStaffManagementAccessProfiles(
    @Query() dto: ListAccessProfilesDto,
  ): Promise<CommonListResponseDto<AccessProfile>> {
    return this.staffManagementListAccessProfilesUseCase.execute(dto);
  }
}
