import { Module } from '@nestjs/common';

import { UpkeyHotelGuestReservationsModule } from './guest-reservations/upkey-hotel-guest-reservations.module';

@Module({
  imports: [UpkeyHotelGuestReservationsModule],
  exports: [UpkeyHotelGuestReservationsModule],
})
export class UpkeyHotelModule {}
