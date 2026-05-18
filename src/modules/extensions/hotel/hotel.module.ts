import { Module } from '@nestjs/common';

import { HotelAccessCredentialsModule } from './access-credentials/hotel-access-credentials.module';
import { HotelAccessKeysModule } from './access-keys/hotel-access-keys.module';
import { HotelAccessPoliciesModule } from './access-policies/hotel-access-policies.module';
import { HotelGuestReservationsModule } from './guest-reservations/hotel-guest-reservations.module';
import { HotelCheckInModule } from './use-cases/hotel-check-in.module';
import { HotelUsersModule } from './users/hotel-users.module';

@Module({
  imports: [
    HotelUsersModule,
    HotelAccessPoliciesModule,
    HotelAccessCredentialsModule,
    HotelAccessKeysModule,
    HotelCheckInModule,
    HotelGuestReservationsModule,
  ],
  exports: [
    HotelUsersModule,
    HotelAccessPoliciesModule,
    HotelAccessCredentialsModule,
    HotelAccessKeysModule,
    HotelCheckInModule,
    HotelGuestReservationsModule,
  ],
})
export class HotelExtensionModule {}
