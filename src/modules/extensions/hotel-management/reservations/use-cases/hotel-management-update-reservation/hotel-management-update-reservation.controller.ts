import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateReservationDto } from './hotel-management-update-reservation.dto';
import { HotelManagementUpdateReservationUseCase } from './hotel-management-update-reservation.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementUpdateReservationController {
  constructor(
    private readonly hotelManagementUpdateReservationUseCase: HotelManagementUpdateReservationUseCase,
  ) {}

  @Put('extensions/hotel-management/reservations/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update hotel management reservation by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateHotelManagementReservationById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementUpdateReservationDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    dto.id = id;
    return await this.hotelManagementUpdateReservationUseCase.execute(dto);
  }
}
