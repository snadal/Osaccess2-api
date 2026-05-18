import { Module } from '@nestjs/common';
import { AccessKeysModule } from 'src/modules/core/access/access-keys/access-keys.module';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { LockSlotsModule } from 'src/modules/core/facilities/infrastructure/lock-slots/lock-slots.module';

import { GetHotelGuestReservationController } from './use-cases/get-hotel-guest-reservation/get-hotel-guest-reservation.controller';
import { GetHotelGuestReservationUseCase } from './use-cases/get-hotel-guest-reservation/get-hotel-guest-reservation.use-case';
import { PostHotelGuestReservationRemoteOpeningController } from './use-cases/post-hotel-guest-reservation-remote-opening/post-hotel-guest-reservation-remote-opening.controller';
import { PostHotelGuestReservationRemoteOpeningUseCase } from './use-cases/post-hotel-guest-reservation-remote-opening/post-hotel-guest-reservation-remote-opening.use-case';

@Module({
  imports: [AccessPoliciesModule, AccessKeysModule, LockSlotsModule],
  controllers: [
    GetHotelGuestReservationController,
    PostHotelGuestReservationRemoteOpeningController,
  ],
  providers: [
    GetHotelGuestReservationUseCase,
    PostHotelGuestReservationRemoteOpeningUseCase,
  ],
  exports: [
    GetHotelGuestReservationUseCase,
    PostHotelGuestReservationRemoteOpeningUseCase,
  ],
})
export class HotelGuestReservationsModule {}
