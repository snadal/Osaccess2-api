import { Module } from '@nestjs/common';

import { UpkeyHotelModule } from './hotel/upkey-hotel.module';
import { UpkeyOmnilockModule } from './omnilock/upkey-omnilock.module';
import { UpkeyStaffModule } from './staff/upkey-staff.module';

@Module({
  imports: [UpkeyOmnilockModule, UpkeyStaffModule, UpkeyHotelModule],
  exports: [UpkeyOmnilockModule, UpkeyStaffModule, UpkeyHotelModule],
})
export class UpkeyExtensionModule {}
