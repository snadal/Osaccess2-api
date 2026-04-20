import { Module } from '@nestjs/common';

import { AccessCredentialsModule } from './access-credentials/access-credentials.module';
import { AccessKeysModule } from './access-keys/access-keys.module';
import { AccessPoliciesModule } from './access-policies/access-policies.module';
import { AccessProfilesModule } from './access-profiles/access-profiles.module';
import { AccessProvisioningTasksModule } from './access-provisioning-tasks/access-provisioning-tasks.module';
import { AccessSchedulersModule } from './access-schedulers/access-schedulers.module';

@Module({
  imports: [
    AccessCredentialsModule,
    AccessKeysModule,
    AccessPoliciesModule,
    AccessProfilesModule,
    AccessProvisioningTasksModule,
    AccessSchedulersModule,
  ],
  exports: [
    AccessCredentialsModule,
    AccessKeysModule,
    AccessPoliciesModule,
    AccessProfilesModule,
    AccessProvisioningTasksModule,
    AccessSchedulersModule,
  ],
})
export class AccessModule {}
