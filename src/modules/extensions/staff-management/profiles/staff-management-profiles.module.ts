import { Module } from '@nestjs/common';
import { ProfilesModule } from 'src/modules/core/profiles/profiles.module';

import { StaffManagementCreateProfileController } from './use-cases/staff-management-create-profile/staff-management-create-profile.controller';
import { StaffManagementDeleteProfileController } from './use-cases/staff-management-delete-profile/staff-management-delete-profile.controller';
import { StaffManagementGetProfileController } from './use-cases/staff-management-get-profile/staff-management-get-profile.controller';
import { StaffManagementListProfilesController } from './use-cases/staff-management-list-profiles/staff-management-list-profiles.controller';
import { StaffManagementListProfilesUseCase } from './use-cases/staff-management-list-profiles/staff-management-list-profiles.use-case';
import { StaffManagementUpdateProfileController } from './use-cases/staff-management-update-profile/staff-management-update-profile.controller';

@Module({
  imports: [ProfilesModule],
  controllers: [
    StaffManagementListProfilesController,
    StaffManagementCreateProfileController,
    StaffManagementGetProfileController,
    StaffManagementUpdateProfileController,
    StaffManagementDeleteProfileController,
  ],
  providers: [StaffManagementListProfilesUseCase],
})
export class StaffManagementProfilesModule {}
