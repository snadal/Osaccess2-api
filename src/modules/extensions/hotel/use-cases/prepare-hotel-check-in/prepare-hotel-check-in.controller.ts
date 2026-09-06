import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import {
  PrepareHotelCheckInDto,
  PrepareHotelCheckInResDto,
} from './prepare-hotel-check-in.dto';
import { PrepareHotelCheckInUseCase } from './prepare-hotel-check-in.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class PrepareHotelCheckInController {
  constructor(
    private readonly prepareHotelCheckInUseCase: PrepareHotelCheckInUseCase,
  ) {}

  @Version('1')
  @RequireRights('hotel.checkin.create')
  @Post('extensions/hotel/check-in/prepare')
  @ApiOperation({
    summary:
      'Prepare KEYCARD_OFFLINE UPSM for fast hotel check-in without persisting the stay',
  })
  async prepare(
    @Body() dto: PrepareHotelCheckInDto,
  ): Promise<PrepareHotelCheckInResDto> {
    return this.prepareHotelCheckInUseCase.execute(dto);
  }
}
