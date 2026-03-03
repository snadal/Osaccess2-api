import { Controller, Get, Query, Version } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { HotelManagementListReservationsDto } from './hotel-management-list-reservations.dto';
import { HotelManagementListReservationsUseCase } from './hotel-management-list-reservations.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementListReservationsController {
  constructor(
    private readonly hotelManagementListReservationsUseCase: HotelManagementListReservationsUseCase,
  ) {}

  @Version('1')
  @Get('extensions/hotel-management/reservations')
  async listHotelManagementReservations(
    @Query() dto: HotelManagementListReservationsDto,
  ): Promise<any> {
    return await this.hotelManagementListReservationsUseCase.execute(dto);
  }
}
