import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostHotelGuestReservationRemoteOpeningDto } from './post-hotel-guest-reservation-remote-opening.dto';
import { PostHotelGuestReservationRemoteOpeningUseCase } from './post-hotel-guest-reservation-remote-opening.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class PostHotelGuestReservationRemoteOpeningController {
  constructor(
    private readonly postHotelGuestReservationRemoteOpeningUseCase: PostHotelGuestReservationRemoteOpeningUseCase,
  ) {}

  @Public()
  @Version('1')
  @Post('extensions/hotel/guest-reservations/remote-opening')
  @ApiOperation({
    summary:
      'Guest remote opening by reservation code and lock slot ID (public)',
  })
  async postHotelGuestReservationRemoteOpening(
    @Body() dto: PostHotelGuestReservationRemoteOpeningDto,
  ): Promise<unknown> {
    return this.postHotelGuestReservationRemoteOpeningUseCase.execute(dto);
  }
}
