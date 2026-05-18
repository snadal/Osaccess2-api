import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetHotelGuestReservationDto } from './get-hotel-guest-reservation.dto';
import { GetHotelGuestReservationUseCase } from './get-hotel-guest-reservation.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class GetHotelGuestReservationController {
  constructor(
    private readonly getHotelGuestReservationUseCase: GetHotelGuestReservationUseCase,
  ) {}

  @Public()
  @Version('1')
  @Get('extensions/hotel/guest-reservations/:code')
  @ApiOperation({
    summary: 'Get hotel guest reservation by access-policy code (public)',
  })
  async getHotelGuestReservation(
    @Param('code') code: string,
    @Query() dto: GetHotelGuestReservationDto,
  ): Promise<any> {
    return this.getHotelGuestReservationUseCase.execute(code, dto);
  }
}
