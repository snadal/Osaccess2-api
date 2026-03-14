import { Module } from '@nestjs/common';

import { StaffManagementKeysModule } from './keys/staff-management-keys.module';
import { StaffManagementMethodsModule } from './methods/staff-management-methods.module';
import { StaffManagementPermissionsModule } from './permissions/staff-management-permissions.module';
import { StaffManagementProfilesModule } from './profiles/staff-management-profiles.module';
import { StaffManagementRolesModule } from './roles/staff-management-roles.module';
import { StaffManagementSchedulersModule } from './schedulers/staff-management-schedulers.module';
import { StaffManagementUsersModule } from './users/staff-management-users.module';

@Module({
  imports: [
    StaffManagementUsersModule,
    StaffManagementProfilesModule,
    StaffManagementRolesModule,
    StaffManagementSchedulersModule,
    StaffManagementPermissionsModule,
    StaffManagementMethodsModule,
    StaffManagementKeysModule,
  ],
  exports: [
    StaffManagementUsersModule,
    StaffManagementProfilesModule,
    StaffManagementRolesModule,
    StaffManagementSchedulersModule,
    StaffManagementPermissionsModule,
    StaffManagementMethodsModule,
    StaffManagementKeysModule,
  ],
})
export class StaffManagementModule {}
