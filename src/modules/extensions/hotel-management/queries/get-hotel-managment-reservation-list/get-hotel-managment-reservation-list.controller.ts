import { Controller, Get, Query } from '@nestjs/common';
import { GetHotelManagmentReservationListDto } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-reservation-list/get-hotel-managment-reservation-list.dto';
import { GetHotelManagmentReservationListUseCase } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-reservation-list/get-hotel-managment-reservation-list.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class GetHotelManagmentReservationListController {
  constructor(
    private readonly getHotelManagmentReservationListUseCase: GetHotelManagmentReservationListUseCase,
  ) {}

  @Get('v1/extensions/hotel-management/reservations')
  async getHotelManagmentReservationList(
    @Query()
    getHotelManagmentReservationListDto: GetHotelManagmentReservationListDto,
  ): Promise<any> {
    return await this.getHotelManagmentReservationListUseCase.execute(
      getHotelManagmentReservationListDto,
    );
  }
}
