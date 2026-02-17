import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetHotelManagmentReservationDto } from './get-hotel-managment-reservation.dto';
import { GetHotelManagmentReservationUseCase } from './get-hotel-managment-reservation.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class GetHotelManagmentReservationController {
  constructor(
    private readonly getHotelManagmentReservationUseCase: GetHotelManagmentReservationUseCase,
  ) {}

  @Public()
  @Version('1')
  @Get('extensions/hotel-management/reservations/:code')
  @ApiOperation({
    summary: 'Get hotel management reservation by code (public)',
  })
  async getHotelManagmentReservation(
    @Param('code') code: string,
    @Query() dto: GetHotelManagmentReservationDto,
  ): Promise<any> {
    return await this.getHotelManagmentReservationUseCase.execute(code, dto);
  }
}
