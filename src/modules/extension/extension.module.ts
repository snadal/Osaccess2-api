import { Module } from '@nestjs/common';
import { HotelManagmentModule } from './hotel-managment/hotel-managment.module';
import { PasscodeMethodModule } from './passcode-method/passcode-method.module';

@Module({
  imports: [HotelManagmentModule, PasscodeMethodModule],
  controllers: [],
  providers: [],
  exports: [HotelManagmentModule, PasscodeMethodModule],
})
export class ExtensionModule {}
