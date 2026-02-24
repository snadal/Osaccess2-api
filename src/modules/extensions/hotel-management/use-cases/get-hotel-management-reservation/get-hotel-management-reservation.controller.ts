import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetHotelManagementReservationDto } from './get-hotel-management-reservation.dto';
import { GetHotelManagementReservationUseCase } from './get-hotel-management-reservation.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class GetHotelManagementReservationController {
  constructor(
    private readonly getHotelManagementReservationUseCase: GetHotelManagementReservationUseCase,
  ) {}

  @Public()
  @Version('1')
  @Get('extensions/hotel-management/reservations/:code')
  @ApiOperation({
    summary: 'Get hotel management reservation by code (public)',
  })
  async getHotelManagementReservation(
    @Param('code') code: string,
    @Query() dto: GetHotelManagementReservationDto,
  ): Promise<any> {
    return await this.getHotelManagementReservationUseCase.execute(code, dto);
  }
}
