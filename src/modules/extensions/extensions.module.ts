import { Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { PasscodeMethodModule } from './passcode-method/passcode-method.module';
import { RootModule } from './root/root.module';

@Module({
  imports: [
    HealthModule,
    AuthModule,
    HotelManagementModule,
    PasscodeMethodModule,
    RootModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    HealthModule,
    AuthModule,
    HotelManagementModule,
    PasscodeMethodModule,
    RootModule,
  ],
})
export class ExtensionsModule {}
