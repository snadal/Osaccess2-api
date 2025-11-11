import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import { ApiKeysModule } from './api-keys/api-keys.module';
import { CardReadersModule } from './card-readers/card-readers.module';
import { EmailTemplateModule } from './email-template/email-template.module';
import { ExtensionSettingsModule } from './extension-settings/extension-settings.module';
import { FloorModule } from './floor/floor.module';
import { GatewaySlotsModule } from './gateway-slots/gateway-slots.module';
import { GatewaysModule } from './gateways/gateways.module';
import { HttpLogsModule } from './http-logs/http-logs.module';
import { KeysModule } from './keys/keys.module';
import { LockModule } from './lock/lock.module';
import { LockSlotModule } from './lock-slot/lock-slot.module';
import { LockSlotRecordsModule } from './lock-slot-records/lock-slot-records.module';
import { MethodsModule } from './methods/methods.module';
import { PermissionsModule } from './permissions/permissions.module';
import { SpaceTagModule } from './space-tag/space-tag.module';
import { SpacesModule } from './spaces/spaces.module';
import { SubSpaceModule } from './sub-space/sub-space.module';
import { TenantModule } from './tenant/tenant.module';
import { UsersModule } from './users/users.module';
import { ZonesModule } from './zones/zones.module';

@Module({
  imports: [
    RepositoryModule,
    ExtensionSettingsModule,
    FloorModule,
    ZonesModule,
    ApiKeysModule,
    CardReadersModule,
    EmailTemplateModule,
    GatewaysModule,
    GatewaySlotsModule,
    HttpLogsModule,
    KeysModule,
    LockModule,
    LockSlotModule,
    LockSlotRecordsModule,
    MethodsModule,
    PermissionsModule,
    SpacesModule,
    SpaceTagModule,
    SubSpaceModule,
    TenantModule,
    UsersModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    ExtensionSettingsModule,
    RepositoryModule,
    EmailTemplateModule,
    ApiKeysModule,
    CardReadersModule,
    FloorModule,
    GatewaysModule,
    GatewaySlotsModule,
    HttpLogsModule,
    KeysModule,
    LockModule,
    LockSlotModule,
    LockSlotRecordsModule,
    MethodsModule,
    PermissionsModule,
    SpacesModule,
    SpaceTagModule,
    SubSpaceModule,
    TenantModule,
    UsersModule,
    ZonesModule,
  ],
})
export class CoreModule {}
