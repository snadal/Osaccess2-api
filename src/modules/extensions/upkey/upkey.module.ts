import { Module } from '@nestjs/common';

import { UpkeyHotelModule } from './hotel/upkey-hotel.module';
import { UpkeyOmnilockModule } from './omnilock/upkey-omnilock.module';
import { UpkeyStaffModule } from './staff/upkey-staff.module';
import { UpkeyUsersModule } from './users/upkey-users.module';
import { UpkeyWellKnownModule } from './well-known/upkey-well-known.module';

@Module({
  imports: [
    UpkeyOmnilockModule,
    UpkeyStaffModule,
    UpkeyUsersModule,
    UpkeyHotelModule,
    UpkeyWellKnownModule,
  ],
  exports: [
    UpkeyOmnilockModule,
    UpkeyStaffModule,
    UpkeyUsersModule,
    UpkeyHotelModule,
    UpkeyWellKnownModule,
  ],
})
export class UpkeyExtensionModule {}
