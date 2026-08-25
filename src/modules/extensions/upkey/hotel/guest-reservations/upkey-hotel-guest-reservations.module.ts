import { Module } from '@nestjs/common';
import { AccessPoliciesModule } from 'src/modules/core/access/access-policies/access-policies.module';
import { UsersModule } from 'src/modules/core/iam/users/users.module';
import { UpkeySharedModule } from 'src/modules/extensions/upkey/shared/upkey-shared.module';

import { UpkeyGetHotelGuestReservationController } from './use-cases/upkey-get-hotel-guest-reservation/upkey-get-hotel-guest-reservation.controller';
import { UpkeyGetHotelGuestReservationUseCase } from './use-cases/upkey-get-hotel-guest-reservation/upkey-get-hotel-guest-reservation.use-case';

@Module({
  imports: [UsersModule, AccessPoliciesModule, UpkeySharedModule],
  controllers: [UpkeyGetHotelGuestReservationController],
  providers: [UpkeyGetHotelGuestReservationUseCase],
  exports: [UpkeyGetHotelGuestReservationUseCase],
})
export class UpkeyHotelGuestReservationsModule {}
