import { Module } from '@nestjs/common';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { EmailTemplateModule } from './email-template/email-template.module';
import { EncoderModule } from './encoder/encoder.module';
//import { ExtensionSettingsModule } from './extension-settings/extension-settings.module';
import { FloorModule } from './floor/floor.module';
import { GatewayModule } from './gateway/gateway.module';
import { GatewaySlotModule } from './gateway-slot/gateway-slot.module';
import { HealthModule } from './health/health.module';
import { KeyModule } from './key/key.module';
import { LockModule } from './lock/lock.module';
import { LockSlotModule } from './lock-slot/lock-slot.module';
import { LockSlotActivityModule } from './lock-slot-activity/lock-slot-activity.module';
import { LogModule } from './log/log.module';
import { MethodModule } from './method/method.module';
import { PermissionModule } from './permission/permission.module';
import { SpaceModule } from './space/space.module';
import { SpaceTagModule } from './space-tag/space-tag.module';
import { SubSpaceModule } from './sub-space/sub-space.module';
import { TenantModule } from './tenant/tenant.module';
import { UserModule } from './user/user.module';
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
    EncoderModule,
    //ExtensionSettingsModule,
    FloorModule,
    GatewayModule,
    GatewaySlotModule,
    HealthModule,
    KeyModule,
    LockModule,
    LockSlotModule,
    LockSlotActivityModule,
    LogModule,
    MethodModule,
    PermissionModule,
    SpaceModule,
    SpaceTagModule,
    SubSpaceModule,
    TenantModule,
    UserModule,
    ZoneModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    ExtensionSettingsModule,
    RepositoryModule,
    EmailTemplateModule,
    EncoderModule,
    //ExtensionSettingsModule,
    FloorModule,
    GatewayModule,
    GatewaySlotModule,
    HealthModule,
    KeyModule,
    LockModule,
    LockSlotModule,
    LockSlotActivityModule,
    LogModule,
    MethodModule,
    PermissionModule,
    SpaceModule,
    SpaceTagModule,
    SubSpaceModule,
    TenantModule,
    UserModule,
    ZoneModule,
  ],
})
export class CoreModule {}
