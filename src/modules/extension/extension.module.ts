import { Module } from '@nestjs/common';
import { HotelManagementModule } from './hotel-management/hotel-management.module';
import { PasscodeMethodModule } from './passcode-method/passcode-method.module';

@Module({
  imports: [HotelManagementModule, PasscodeMethodModule],
  controllers: [],
  providers: [],
  exports: [HotelManagementModule, PasscodeMethodModule],
})
export class ExtensionModule {}
