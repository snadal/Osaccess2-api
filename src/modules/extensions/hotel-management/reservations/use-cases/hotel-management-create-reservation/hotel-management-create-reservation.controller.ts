import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreateReservationDto } from './hotel-management-create-reservation.dto';
import { HotelManagementCreateReservationUseCase } from './hotel-management-create-reservation.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementCreateReservationController {
  constructor(
    private readonly hotelManagementCreateReservationUseCase: HotelManagementCreateReservationUseCase,
  ) {}

  @Post('extensions/hotel-management/reservations')
  @Version('1')
  @ApiOperation({
    summary: 'Create hotel management reservation',
  })
  @HttpCode(HttpStatus.CREATED)
  async createHotelManagementReservation(
    @Body() dto: HotelManagementCreateReservationDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    return await this.hotelManagementCreateReservationUseCase.execute(dto);
  }
}
