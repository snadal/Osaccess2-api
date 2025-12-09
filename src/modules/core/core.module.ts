import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import { AccessGroupsModule } from './access-groups/access-groups.module';
import { ApiKeysModule } from './api-keys/api-keys.module';
import { CardReadersModule } from './card-readers/card-readers.module';
import { EmailTemplatesModule } from './email-templates/email-templates.module';
import { ExtensionSettingsModule } from './extension-settings/extension-settings.module';
import { FloorsModule } from './floors/floors.module';
import { GatewaySlotsModule } from './gateway-slots/gateway-slots.module';
import { GatewaysModule } from './gateways/gateways.module';
import { HttpLogsModule } from './http-logs/http-logs.module';
import { KeysModule } from './keys/keys.module';
import { LockSlotRecordsModule } from './lock-slot-records/lock-slot-records.module';
import { LockSlotsModule } from './lock-slots/lock-slots.module';
import { LocksModule } from './locks/locks.module';
import { MethodsModule } from './methods/methods.module';
import { PermissionsModule } from './permissions/permissions.module';
import { SpaceTagsModule } from './space-tags/space-tags.module';
import { SpacesModule } from './spaces/spaces.module';
import { SubSpacesModule } from './sub-spaces/sub-spaces.module';
import { SystemPermissionsModule } from './system-permissions/system-permissions.module';
import { TenantModule } from './tenant/tenant.module';
import { UsersModule } from './users/users.module';
import { ZonesModule } from './zones/zones.module';
import { RolesModule } from './roles/roles.module';

@Module({
  imports: [
    RolesModule,
    RepositoryModule,
    AccessGroupsModule,
    ExtensionSettingsModule,
    FloorsModule,
    ZonesModule,
    ApiKeysModule,
    CardReadersModule,
    EmailTemplatesModule,
    GatewaysModule,
    GatewaySlotsModule,
    HttpLogsModule,
    KeysModule,
    LocksModule,
    LockSlotsModule,
    LockSlotRecordsModule,
    MethodsModule,
    PermissionsModule,
    SpacesModule,
    SpaceTagsModule,
    SubSpacesModule,
    SystemPermissionsModule,
    TenantModule,
    UsersModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    AccessGroupsModule,
    ExtensionSettingsModule,
    RepositoryModule,
    EmailTemplatesModule,
    ApiKeysModule,
    CardReadersModule,
    FloorsModule,
    GatewaysModule,
    GatewaySlotsModule,
    HttpLogsModule,
    KeysModule,
    LocksModule,
    LockSlotsModule,
    LockSlotRecordsModule,
    MethodsModule,
    PermissionsModule,
    SpacesModule,
    SpaceTagsModule,
    SubSpacesModule,
    SystemPermissionsModule,
    TenantModule,
    UsersModule,
    ZonesModule,
  ],
})
export class CoreModule {}
