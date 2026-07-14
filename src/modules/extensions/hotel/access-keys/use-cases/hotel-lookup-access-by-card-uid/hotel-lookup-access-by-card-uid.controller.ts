import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { HotelLookupAccessByCardUidDto } from './hotel-lookup-access-by-card-uid.dto';
import { HotelLookupAccessByCardUidResponseDto } from './hotel-lookup-access-by-card-uid.response';
import { HotelLookupAccessByCardUidUseCase } from './hotel-lookup-access-by-card-uid.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelLookupAccessByCardUidController {
  constructor(
    private readonly hotelLookupAccessByCardUidUseCase: HotelLookupAccessByCardUidUseCase,
  ) {}

  @Get('extensions/hotel/access-keys/lookup-by-card-uid')
  @Version('1')
  @RequireRights('hotel.reservations.list')
  @ApiOperation({
    summary: 'Resolve hotel access by physical keycard UID',
    description:
      'Looks up the KEYCARD_ONLINE access key whose value matches the decimal card UID, then returns the linked credential, reservation, and access scope.',
  })
  async lookupByCardUid(
    @Query() dto: HotelLookupAccessByCardUidDto,
  ): Promise<HotelLookupAccessByCardUidResponseDto> {
    return await this.hotelLookupAccessByCardUidUseCase.execute(dto);
  }
}
