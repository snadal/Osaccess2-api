import { Controller, Get, Query } from '@nestjs/common';
import { GetHotelManagmentReservationListDto } from './get-hotel-managment-reservation-list.dto';
import { GetHotelManagmentReservationListUseCase } from './get-hotel-managment-reservation-list.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Extension - Hotel Management - Reservation List')
@Controller()
export class GetHotelManagmentReservationListController {
  constructor(
    private readonly getHotelManagmentReservationListUseCase: GetHotelManagmentReservationListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/hotel-management/reservations')
  async getHotelManagmentReservationList(
    @Query()
    getHotelManagmentReservationListDto: GetHotelManagmentReservationListDto,
  ): Promise<any> {
    return await this.getHotelManagmentReservationListUseCase.execute(
      getHotelManagmentReservationListDto,
    );
  }
}
