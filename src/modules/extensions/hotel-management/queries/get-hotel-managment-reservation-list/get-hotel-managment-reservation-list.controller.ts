import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetHotelManagmentReservationListDto } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-reservation-list/get-hotel-managment-reservation-list.dto';
import { GetHotelManagmentReservationListUseCase } from 'src/modules/extensions/hotel-management/queries/get-hotel-managment-reservation-list/get-hotel-managment-reservation-list.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class GetHotelManagmentReservationListController {
  constructor(
    private readonly getHotelManagmentReservationListUseCase: GetHotelManagmentReservationListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
