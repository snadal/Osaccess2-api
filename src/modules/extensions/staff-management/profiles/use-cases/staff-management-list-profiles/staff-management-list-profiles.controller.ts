import { Controller, Get, Query, Version } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Profile } from 'src/modules/core/profiles/entities/profile.entity';
import { ListProfilesDto } from 'src/modules/core/profiles/use-cases/list-profiles/list-profiles.dto';
import { ListProfilesUseCase } from 'src/modules/core/profiles/use-cases/list-profiles/list-profiles.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListProfilesController {
  constructor(private readonly listProfilesUseCase: ListProfilesUseCase) {}

  @Get('extensions/staff-management/profiles')
  @Version('1')
  async listStaffManagementProfiles(
    @Query() dto: ListProfilesDto,
  ): Promise<CommonListResponseDto<Profile>> {
    return this.listProfilesUseCase.execute({
      ...(dto as any),
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
