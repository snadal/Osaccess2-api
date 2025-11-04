import { Module } from '@nestjs/common';
import { AuthModule } from 'src/modules/extensions/auth/auth.module';
import { HotelManagementModule } from 'src/modules/extensions/hotel-management/hotel-management.module';
import { PasscodeMethodModule } from 'src/modules/extensions/passcode-method/passcode-method.module';
import { RootModule } from 'src/modules/extensions/root/root.module';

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
export class ExtensionsModule {}
