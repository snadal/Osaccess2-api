import { Module } from '@nestjs/common';
import { AccessProfilesModule } from 'src/modules/core/access/access-profiles/access-profiles.module';

import { StaffManagementCreateAccessProfileController } from './use-cases/staff-management-create-access-profile/staff-management-create-access-profile.controller';
import { StaffManagementDeleteAccessProfileController } from './use-cases/staff-management-delete-access-profile/staff-management-delete-access-profile.controller';
import { StaffManagementGetAccessProfileController } from './use-cases/staff-management-get-access-profile/staff-management-get-access-profile.controller';
import { StaffManagementListAccessProfilesController } from './use-cases/staff-management-list-access-profiles/staff-management-list-access-profiles.controller';
import { StaffManagementListAccessProfilesUseCase } from './use-cases/staff-management-list-access-profiles/staff-management-list-access-profiles.use-case';
import { StaffManagementUpdateAccessProfileController } from './use-cases/staff-management-update-access-profile/staff-management-update-access-profile.controller';

@Module({
  imports: [AccessProfilesModule],
  controllers: [
    StaffManagementListAccessProfilesController,
    StaffManagementCreateAccessProfileController,
    StaffManagementGetAccessProfileController,
    StaffManagementUpdateAccessProfileController,
    StaffManagementDeleteAccessProfileController,
  ],
  providers: [StaffManagementListAccessProfilesUseCase],
})
export class StaffManagementAccessProfilesModule {}
