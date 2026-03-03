import { Module } from '@nestjs/common';

import { HotelManagementReservationsModule } from './reservations/hotel-management-reservations.module';

@Module({
  imports: [HotelManagementReservationsModule],
  exports: [HotelManagementReservationsModule],
})
export class HotelManagementModule {}
