import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { PasscodeMethodModule } from './passcode-method/passcode-method.module';

@Module({
  imports: [AuthModule, HotelManagementModule, PasscodeMethodModule],
  controllers: [],
  providers: [],
  exports: [AuthModule, HotelManagementModule, PasscodeMethodModule],
})
export class ExtensionModule {}
