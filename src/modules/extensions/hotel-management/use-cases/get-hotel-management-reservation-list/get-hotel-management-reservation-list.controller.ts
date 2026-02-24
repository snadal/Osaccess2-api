import { Controller, Get, Query, Version } from '@nestjs/common';
import { GetHotelManagementReservationListDto } from 'src/modules/extensions/hotel-management/use-cases/get-hotel-management-reservation-list/get-hotel-management-reservation-list.dto';
import { GetHotelManagementReservationListUseCase } from 'src/modules/extensions/hotel-management/use-cases/get-hotel-management-reservation-list/get-hotel-management-reservation-list.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class GetHotelManagementReservationListController {
  constructor(
    private readonly getHotelManagementReservationListUseCase: GetHotelManagementReservationListUseCase,
  ) {}

  @Version('1')
  @Get('extensions/hotel-management/reservations')
  async getHotelManagementReservationList(
    @Query()
    getHotelManagementReservationListDto: GetHotelManagementReservationListDto,
  ): Promise<any> {
    return await this.getHotelManagementReservationListUseCase.execute(
      getHotelManagementReservationListDto,
    );
  }
}
