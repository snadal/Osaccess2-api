import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { OmnilockExtensionModule } from './omnilock/omnilock-extension.module';
import { PasscodeMethodModule } from './passcode-method/passcode-method.module';
import { RootModule } from './root/root.module';

@Module({
  imports: [
    HealthModule,
    AuthModule,
    HotelManagementModule,
    OmnilockExtensionModule,
    PasscodeMethodModule,
    RootModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    HealthModule,
    AuthModule,
    HotelManagementModule,
    OmnilockExtensionModule,
    PasscodeMethodModule,
    RootModule,
  ],
})
export class ExtensionsModule {}
