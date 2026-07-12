import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  GetHotelCheckInOccupancyDto,
  GetHotelCheckInOccupancyResDto,
} from './get-hotel-check-in-occupancy.dto';
import { GetHotelCheckInOccupancyUseCase } from './get-hotel-check-in-occupancy.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class GetHotelCheckInOccupancyController {
  constructor(
    private readonly getHotelCheckInOccupancyUseCase: GetHotelCheckInOccupancyUseCase,
  ) {}

  @Get('extensions/hotel/check-in/occupancy')
  @Version('1')
  @RequireRights('hotel.checkin.list')
  @ApiOperation({
    summary: 'List space ids occupied by hotel reservations for a date range',
  })
  async getOccupancy(
    @Query() dto: GetHotelCheckInOccupancyDto,
  ): Promise<GetHotelCheckInOccupancyResDto> {
    return this.getHotelCheckInOccupancyUseCase.execute(dto);
  }
}
