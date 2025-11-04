import { Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';
import { PostHotelManagementCheckInController } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-check-in/post-hotel-management-check-in.controller';
import { PostHotelManagementCheckInUseCase } from 'src/modules/extensions/hotel-management/commands/post-hotel-management-check-in/post-hotel-management-check-in.use-case';
import { GetHotelManagmentGuestListController } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-guest-list/get-hotel-managment-guest-list.controller';
import { GetHotelManagmentGuestListUseCase } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-guest-list/get-hotel-managment-guest-list.use-case';
import { GetHotelManagmentReservationListController } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-reservation-list/get-hotel-managment-reservation-list.controller';
import { GetHotelManagmentReservationListUseCase } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-reservation-list/get-hotel-managment-reservation-list.use-case';

@Module({
  imports: [CoreModule],
  controllers: [
    PostHotelManagementCheckInController,
    GetHotelManagmentGuestListController,
    GetHotelManagmentReservationListController,
  ],
  providers: [
    PostHotelManagementCheckInUseCase,
    GetHotelManagmentGuestListUseCase,
    GetHotelManagmentReservationListUseCase,
  ],
  exports: [
    PostHotelManagementCheckInUseCase,
    GetHotelManagmentGuestListUseCase,
    GetHotelManagmentReservationListUseCase,
  ],
})
export class HotelManagementModule {}
