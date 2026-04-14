import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import { AccessCredentialsModule } from './access-credentials/access-credentials.module';
import { AccessKeysModule } from './access-keys/access-keys.module';
import { AccessPoliciesModule } from './access-policies/access-policies.module';
import { AccessProfilesModule } from './access-profiles/access-profiles.module';
import { AccessProvisioningTasksModule } from './access-provisioning-tasks/access-provisioning-tasks.module';
import { BuildingsModule } from './buildings/buildings.module';
import { CardReadersModule } from './card-readers/card-readers.module';
import { EmailTemplatesModule } from './email-templates/email-templates.module';
import { ExtensionSettingsModule } from './extension-settings/extension-settings.module';
import { FloorsModule } from './floors/floors.module';
import { GatewaySlotsModule } from './gateway-slots/gateway-slots.module';
import { GatewaysModule } from './gateways/gateways.module';
import { HttpLogsModule } from './http-logs/http-logs.module';
import { IncidenceReportsModule } from './incidence-reports/incidence-reports.module';
import { LockSlotRecordsModule } from './lock-slot-records/lock-slot-records.module';
import { LockSlotsModule } from './lock-slots/lock-slots.module';
import { LocksModule } from './locks/locks.module';
import { RolesModule } from './roles/roles.module';
import { SchedulersModule } from './schedulers/schedulers.module';
import { SpaceTagsModule } from './space-tags/space-tags.module';
import { SpacesModule } from './spaces/spaces.module';
import { SubSpacesModule } from './sub-spaces/sub-spaces.module';
import { TenantModule } from './tenant/tenant.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    RolesModule,
    SchedulersModule,
    RepositoryModule,
    AccessProfilesModule,
    ExtensionSettingsModule,
    FloorsModule,
    BuildingsModule,
    CardReadersModule,
    EmailTemplatesModule,
    GatewaysModule,
    GatewaySlotsModule,
    HttpLogsModule,
    IncidenceReportsModule,
    AccessProvisioningTasksModule,
    AccessKeysModule,
    LocksModule,
    LockSlotsModule,
    LockSlotRecordsModule,
    AccessCredentialsModule,
    AccessPoliciesModule,
    SpacesModule,
    SpaceTagsModule,
    SubSpacesModule,
    TenantModule,
    UsersModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    AccessProfilesModule,
    ExtensionSettingsModule,
    RepositoryModule,
    EmailTemplatesModule,
    CardReadersModule,
    FloorsModule,
    GatewaysModule,
    GatewaySlotsModule,
    HttpLogsModule,
    IncidenceReportsModule,
    AccessProvisioningTasksModule,
    AccessKeysModule,
    LocksModule,
    LockSlotsModule,
    LockSlotRecordsModule,
    AccessCredentialsModule,
    AccessPoliciesModule,
    SpacesModule,
    SpaceTagsModule,
    SubSpacesModule,
    TenantModule,
    UsersModule,
    BuildingsModule,
  ],
})
export class CoreModule {}
