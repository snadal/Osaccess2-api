import { Module } from '@nestjs/common';
import { EmailTemplateModule } from 'src/modules/core/email-template/email-template.module';
import { EncoderModule } from 'src/modules/core/encoder/encoder.module';
import { ExtensionSettingsModule } from 'src/modules/core/extension-settings/extension-settings.module';
import { FloorModule } from 'src/modules/core/floor/floor.module';
import { GatewayModule } from 'src/modules/core/gateway/gateway.module';
import { GatewaySlotModule } from 'src/modules/core/gateway-slot/gateway-slot.module';
import { HealthModule } from 'src/modules/core/health/health.module';
import { HttpLogsModule } from 'src/modules/core/http-logs/http-logs.module';
import { KeyModule } from 'src/modules/core/key/key.module';
import { LockModule } from 'src/modules/core/lock/lock.module';
import { LockSlotModule } from 'src/modules/core/lock-slot/lock-slot.module';
import { LockSlotActivityModule } from 'src/modules/core/lock-slot-activity/lock-slot-activity.module';
import { MethodsModule } from 'src/modules/core/methods/methods.module';
import { PermissionsModule } from 'src/modules/core/permissions/permissions.module';
import { SpaceModule } from 'src/modules/core/space/space.module';
import { SpaceTagModule } from 'src/modules/core/space-tag/space-tag.module';
import { SubSpaceModule } from 'src/modules/core/sub-space/sub-space.module';
import { TenantModule } from 'src/modules/core/tenant/tenant.module';
import { UsersModule } from 'src/modules/core/users/users.module';
import { ZoneModule } from 'src/modules/core/zone/zone.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [
    RepositoryModule,
    ExtensionSettingsModule,
    FloorModule,
    ZoneModule,
    EncoderModule,
    EmailTemplateModule,
    GatewayModule,
    GatewaySlotModule,
    HealthModule,
    HttpLogsModule,
    KeyModule,
    LockModule,
    LockSlotModule,
    LockSlotActivityModule,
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
    HealthModule,
    HttpLogsModule,
    KeyModule,
    LockModule,
    LockSlotModule,
    LockSlotActivityModule,
    MethodsModule,
    PermissionsModule,
    SpaceModule,
    SpaceTagModule,
    SubSpaceModule,
    TenantModule,
    UsersModule,
    ZoneModule,
  ],
})
export class CoreModule {}
