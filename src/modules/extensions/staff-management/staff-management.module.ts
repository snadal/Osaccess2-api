import { Module } from '@nestjs/common';

import { StaffManagementAccessCredentialsModule } from './access-credentials/staff-management-access-credentials.module';
import { StaffManagementAccessKeysModule } from './access-keys/staff-management-access-keys.module';
import { StaffManagementAccessPoliciesModule } from './access-policies/staff-management-access-policies.module';
import { StaffManagementAccessProfilesModule } from './access-profiles/staff-management-access-profiles.module';
import { StaffManagementAccessSchedulersModule } from './access-schedulers/staff-management-access-schedulers.module';
import { StaffManagementRolesModule } from './roles/staff-management-roles.module';
import { StaffManagementUsersModule } from './users/staff-management-users.module';

@Module({
  imports: [
    StaffManagementUsersModule,
    StaffManagementAccessProfilesModule,
    StaffManagementRolesModule,
    StaffManagementAccessSchedulersModule,
    StaffManagementAccessPoliciesModule,
    StaffManagementAccessCredentialsModule,
    StaffManagementAccessKeysModule,
  ],
  exports: [
    StaffManagementUsersModule,
    StaffManagementAccessProfilesModule,
    StaffManagementRolesModule,
    StaffManagementAccessSchedulersModule,
    StaffManagementAccessPoliciesModule,
    StaffManagementAccessCredentialsModule,
    StaffManagementAccessKeysModule,
  ],
})
export class StaffManagementModule {}
