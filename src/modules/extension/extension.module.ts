import { Module } from '@nestjs/common';
import { AuthModule } from 'src/modules/extension/auth/auth.module';
import { HotelManagementModule } from 'src/modules/extension/hotel-management/hotel-management.module';
import { PasscodeMethodModule } from 'src/modules/extension/passcode-method/passcode-method.module';
import { RootModule } from 'src/modules/extension/root/root.module';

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
