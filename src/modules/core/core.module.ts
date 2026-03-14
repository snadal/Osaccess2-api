import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import { BuildingsModule } from './buildings/buildings.module';
import { CardReadersModule } from './card-readers/card-readers.module';
import { EmailTemplatesModule } from './email-templates/email-templates.module';
import { ExtensionSettingsModule } from './extension-settings/extension-settings.module';
import { FloorsModule } from './floors/floors.module';
import { GatewaySlotsModule } from './gateway-slots/gateway-slots.module';
import { GatewaysModule } from './gateways/gateways.module';
import { HttpLogsModule } from './http-logs/http-logs.module';
import { IncidenceReportsModule } from './incidence-reports/incidence-reports.module';
import { JobsModule } from './jobs/jobs.module';
import { KeysModule } from './keys/keys.module';
import { LockSlotRecordsModule } from './lock-slot-records/lock-slot-records.module';
import { LockSlotsModule } from './lock-slots/lock-slots.module';
import { LocksModule } from './locks/locks.module';
import { MethodsModule } from './methods/methods.module';
import { PermissionsModule } from './permissions/permissions.module';
import { ProfilesModule } from './profiles/profiles.module';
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
    ProfilesModule,
    ExtensionSettingsModule,
    FloorsModule,
    BuildingsModule,
    CardReadersModule,
    EmailTemplatesModule,
    GatewaysModule,
    GatewaySlotsModule,
    HttpLogsModule,
    IncidenceReportsModule,
    JobsModule,
    KeysModule,
    LocksModule,
    LockSlotsModule,
    LockSlotRecordsModule,
    MethodsModule,
    PermissionsModule,
    SpacesModule,
    SpaceTagsModule,
    SubSpacesModule,
    TenantModule,
    UsersModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    ProfilesModule,
    ExtensionSettingsModule,
    RepositoryModule,
    EmailTemplatesModule,
    CardReadersModule,
    FloorsModule,
    GatewaysModule,
    GatewaySlotsModule,
    HttpLogsModule,
    IncidenceReportsModule,
    JobsModule,
    KeysModule,
    LocksModule,
    LockSlotsModule,
    LockSlotRecordsModule,
    MethodsModule,
    PermissionsModule,
    SpacesModule,
    SpaceTagsModule,
    SubSpacesModule,
    TenantModule,
    UsersModule,
    BuildingsModule,
  ],
})
export class CoreModule {}
