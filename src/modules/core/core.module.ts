import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { GatewayModule } from './gateway/gateway.module';
import { GatewaySlotModule } from './gateway-slot/gateway-slot.module';
import { LockModule } from './lock/lock.module';
import { LockSlotModule } from './lock-slot/lock-slot.module';
import { LogModule } from './log/log.module';
import { MethodModule } from './method/method.module';
import { PermissionModule } from './permission/permission.module';
import { SpaceModule } from './space/space.module';
import { SpaceTagModule } from './space-tag/space-tag.module';
import { SubSpaceModule } from './sub-space/sub-space.module';
import { TenantModule } from './tenant/tenant.module';
import { UserModule } from './user/user.module';
import { KeyModule } from './key/key.module';
import { HealthModule } from './health/health.module';
import { EmailTemplateModule } from './email-template/email-template.module';
import { LockSlotActivityModule } from './lock-slot-activity/lock-slot-activity.module';
import { RepositoryModule } from './repository/repository.module';
import { FloorModule } from './floor/floor.module';
import { ZoneModule } from './zone/zone.module';
import { EncoderModule } from './encoder/encoder.module';
import { ExtensionSettingsModule } from './extension-settings/extension-settings.module';

@Module({
  imports: [
    RepositoryModule,
    AuthModule,

    ExtensionSettingsModule,
    FloorModule,
    ZoneModule,
    EncoderModule,
    EmailTemplateModule,
    GatewayModule,
    GatewaySlotModule,
    HealthModule,
    LockModule,
    LockSlotActivityModule,
    LockSlotModule,
    LogModule,
    MethodModule,
    KeyModule,
    PermissionModule,
    SpaceModule,
    SpaceTagModule,
    SubSpaceModule,
    TenantModule,
    UserModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    ExtensionSettingsModule,
    RepositoryModule,
    AuthModule,
    EmailTemplateModule,
    FloorModule,
    ZoneModule,
    EncoderModule,
    GatewayModule,
    GatewaySlotModule,
    HealthModule,
    LockModule,
    LockSlotActivityModule,
    LockSlotModule,
    LogModule,
    MethodModule,
    KeyModule,
    PermissionModule,
    SpaceModule,
    SpaceTagModule,
    SubSpaceModule,
    TenantModule,
    UserModule,
  ],
})
export class CoreModule {}
