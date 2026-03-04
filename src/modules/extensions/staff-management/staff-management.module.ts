import { Module } from '@nestjs/common';

import { StaffManagementMembersModule } from './members/staff-management-members.module';
import { StaffManagementPermissionsModule } from './permissions/staff-management-permissions.module';
import { StaffManagementProfilesModule } from './profiles/staff-management-profiles.module';
import { StaffManagementRolesModule } from './roles/staff-management-roles.module';
import { StaffManagementShedulersModule } from './shedulers/staff-management-shedulers.module';

@Module({
  imports: [
    StaffManagementMembersModule,
    StaffManagementProfilesModule,
    StaffManagementRolesModule,
    StaffManagementShedulersModule,
    StaffManagementPermissionsModule,
  ],
  exports: [
    StaffManagementMembersModule,
    StaffManagementProfilesModule,
    StaffManagementRolesModule,
    StaffManagementShedulersModule,
    StaffManagementPermissionsModule,
  ],
})
export class StaffManagementModule {}
