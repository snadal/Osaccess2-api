import { Module } from '@nestjs/common';

import { StaffAccessCredentialsModule } from './access-credentials/staff-access-credentials.module';
import { StaffAccessKeysModule } from './access-keys/staff-access-keys.module';
import { StaffAccessPoliciesModule } from './access-policies/staff-access-policies.module';
import { StaffAccessProfilesModule } from './access-profiles/staff-access-profiles.module';
import { StaffAccessSchedulersModule } from './access-schedulers/staff-access-schedulers.module';
import { StaffRolesModule } from './roles/staff-roles.module';
import { StaffUsersModule } from './users/staff-users.module';

@Module({
  imports: [
    StaffUsersModule,
    StaffAccessProfilesModule,
    StaffRolesModule,
    StaffAccessSchedulersModule,
    StaffAccessPoliciesModule,
    StaffAccessCredentialsModule,
    StaffAccessKeysModule,
  ],
  exports: [
    StaffUsersModule,
    StaffAccessProfilesModule,
    StaffRolesModule,
    StaffAccessSchedulersModule,
    StaffAccessPoliciesModule,
    StaffAccessCredentialsModule,
    StaffAccessKeysModule,
  ],
})
export class StaffExtensionModule {}
