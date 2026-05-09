import { Controller, Get, Query, Version } from '@nestjs/common';
import { AccessProfile } from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { ListAccessProfilesDto } from 'src/modules/core/access/access-profiles/use-cases/list-access-profiles/list-access-profiles.dto';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffListAccessProfilesUseCase } from './staff-list-access-profiles.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffListAccessProfilesController {
  constructor(
    private readonly staffListAccessProfilesUseCase: StaffListAccessProfilesUseCase,
  ) {}

  @Get('extensions/staff/access-profiles')
  @Version('1')
  async listStaffAccessProfiles(
    @Query() dto: ListAccessProfilesDto,
  ): Promise<CommonListResponseDto<AccessProfile>> {
    return this.staffListAccessProfilesUseCase.execute(dto);
  }
}
