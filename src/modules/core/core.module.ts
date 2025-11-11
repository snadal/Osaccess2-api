import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import { EmailTemplateModule } from './email-template/email-template.module';
import { EncoderModule } from './encoder/encoder.module';
import { ExtensionSettingsModule } from './extension-settings/extension-settings.module';
import { FloorModule } from './floor/floor.module';
import { GatewayModule } from './gateway/gateway.module';
import { GatewaySlotModule } from './gateway-slot/gateway-slot.module';
import { HttpLogsModule } from './http-logs/http-logs.module';
import { KeysModule } from './keys/keys.module';
import { LockModule } from './lock/lock.module';
import { LockSlotModule } from './lock-slot/lock-slot.module';
import { LockSlotRecordsModule } from './lock-slot-records/lock-slot-records.module';
import { MethodsModule } from './methods/methods.module';
import { PermissionsModule } from './permissions/permissions.module';
import { SpaceModule } from './space/space.module';
import { SpaceTagModule } from './space-tag/space-tag.module';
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
    EncoderModule,
    EmailTemplateModule,
    GatewayModule,
    GatewaySlotModule,
    HttpLogsModule,
    KeysModule,
    LockModule,
    LockSlotModule,
    LockSlotRecordsModule,
    MethodsModule,
    PermissionsModule,
    SpaceModule,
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
    EncoderModule,
    FloorModule,
    GatewayModule,
    GatewaySlotModule,
    HttpLogsModule,
    KeysModule,
    LockModule,
    LockSlotModule,
    LockSlotRecordsModule,
    MethodsModule,
    PermissionsModule,
    SpaceModule,
    SpaceTagModule,
    SubSpaceModule,
    TenantModule,
    UsersModule,
    ZonesModule,
  ],
})
export class CoreModule {}
