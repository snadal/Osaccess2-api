import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { HotelManagementDeleteReservationUseCase } from './hotel-management-delete-reservation.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementDeleteReservationController {
  constructor(
    private readonly hotelManagementDeleteReservationUseCase: HotelManagementDeleteReservationUseCase,
  ) {}

  @Delete('extensions/hotel-management/reservations/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete hotel management reservation by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteHotelManagementReservationById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.hotelManagementDeleteReservationUseCase.execute({ id });
  }
}
