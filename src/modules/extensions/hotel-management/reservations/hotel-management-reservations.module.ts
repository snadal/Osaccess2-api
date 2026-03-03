import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { GenerateHotelManagementCheckInController } from '../use-cases/generate-hotel-management-check-in/generate-hotel-management-check-in.controller';
import { GenerateHotelManagementCheckInUseCase } from '../use-cases/generate-hotel-management-check-in/generate-hotel-management-check-in.use-case';
import { HotelManagementCreateReservationController } from './use-cases/hotel-management-create-reservation/hotel-management-create-reservation.controller';
import { HotelManagementCreateReservationUseCase } from './use-cases/hotel-management-create-reservation/hotel-management-create-reservation.use-case';
import { HotelManagementDeleteReservationController } from './use-cases/hotel-management-delete-reservation/hotel-management-delete-reservation.controller';
import { HotelManagementDeleteReservationUseCase } from './use-cases/hotel-management-delete-reservation/hotel-management-delete-reservation.use-case';
import { HotelManagementListReservationsController } from './use-cases/hotel-management-list-reservations/hotel-management-list-reservations.controller';
import { HotelManagementListReservationsUseCase } from './use-cases/hotel-management-list-reservations/hotel-management-list-reservations.use-case';
import { HotelManagementUpdateReservationController } from './use-cases/hotel-management-update-reservation/hotel-management-update-reservation.controller';
import { HotelManagementUpdateReservationUseCase } from './use-cases/hotel-management-update-reservation/hotel-management-update-reservation.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    GenerateHotelManagementCheckInController,
    HotelManagementCreateReservationController,
    HotelManagementListReservationsController,
    HotelManagementUpdateReservationController,
    HotelManagementDeleteReservationController,
  ],
  providers: [
    GenerateHotelManagementCheckInUseCase,
    HotelManagementCreateReservationUseCase,
    HotelManagementListReservationsUseCase,
    HotelManagementUpdateReservationUseCase,
    HotelManagementDeleteReservationUseCase,
  ],
  exports: [
    GenerateHotelManagementCheckInUseCase,
    HotelManagementCreateReservationUseCase,
    HotelManagementListReservationsUseCase,
    HotelManagementUpdateReservationUseCase,
    HotelManagementDeleteReservationUseCase,
  ],
})
export class HotelManagementReservationsModule {}
