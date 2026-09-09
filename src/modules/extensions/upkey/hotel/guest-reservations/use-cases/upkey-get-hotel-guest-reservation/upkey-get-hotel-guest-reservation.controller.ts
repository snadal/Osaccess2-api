import { Controller, Get, Param, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { UpkeyUserWithAccess } from 'src/modules/extensions/upkey/shared/upkey-user-with-access.types';
import { UpkeyGuestAuth } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { UpkeyGetHotelGuestReservationUseCase } from './upkey-get-hotel-guest-reservation.use-case';

@UpkeyGuestAuth()
@SwaggerDecorator('Extensions - Upkey')
@Controller()
export class UpkeyGetHotelGuestReservationController {
  constructor(
    private readonly upkeyGetHotelGuestReservationUseCase: UpkeyGetHotelGuestReservationUseCase,
  ) {}

  @Version('1')
  @Get('extensions/upkey/hotel/guest-reservations/:code')
  @ApiOperation({
    summary: 'Get hotel guest reservation with active mobile keys for Upkey',
    description:
      'Returns the reservation owner and active MOBILE_KEY access-keys for that policy. Auth: `x-tenant-id` + `x-upkey-api-key` (no user JWT). Identity is the access-policy reservation code.',
  })
  async upkeyGetHotelGuestReservation(
    @Param('code') code: string,
  ): Promise<CommonSingleResponseDto<UpkeyUserWithAccess>> {
    return this.upkeyGetHotelGuestReservationUseCase.execute({ code });
  }
}
