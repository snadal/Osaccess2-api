import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';

import { GenerateHotelManagementCheckInController } from './use-cases/generate-hotel-management-check-in/generate-hotel-management-check-in.controller';
import { GenerateHotelManagementCheckInUseCase } from './use-cases/generate-hotel-management-check-in/generate-hotel-management-check-in.use-case';
import { GetHotelManagementReservationController } from './use-cases/get-hotel-management-reservation/get-hotel-management-reservation.controller';
import { GetHotelManagementReservationUseCase } from './use-cases/get-hotel-management-reservation/get-hotel-management-reservation.use-case';
import { GetHotelManagementReservationListController } from './use-cases/get-hotel-management-reservation-list/get-hotel-management-reservation-list.controller';
import { GetHotelManagementReservationListUseCase } from './use-cases/get-hotel-management-reservation-list/get-hotel-management-reservation-list.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    GenerateHotelManagementCheckInController,
    GetHotelManagementReservationListController,
    GetHotelManagementReservationController,
  ],
  providers: [
    GenerateHotelManagementCheckInUseCase,
    GetHotelManagementReservationListUseCase,
    GetHotelManagementReservationUseCase,
  ],
  exports: [
    GenerateHotelManagementCheckInUseCase,
    GetHotelManagementReservationListUseCase,
    GetHotelManagementReservationUseCase,
  ],
})
export class HotelManagementModule {}
