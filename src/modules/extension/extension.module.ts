import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { PasscodeMethodModule } from './passcode-method/passcode-method.module';
import { RootModule } from './root/root.module';

@Module({
  imports: [
    AuthModule,
    HotelManagementModule,
    PasscodeMethodModule,
    RootModule,
  ],
  controllers: [],
  providers: [],
  exports: [
    AuthModule,
    HotelManagementModule,
    PasscodeMethodModule,
    RootModule,
  ],
})
export class ExtensionModule {}
