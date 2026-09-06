import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { PrepareHotelCheckInResDto } from 'src/modules/extensions/hotel/use-cases/prepare-hotel-check-in/prepare-hotel-check-in.dto';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PrepareHotelAccessCredentialDto } from './prepare-hotel-access-credential.dto';
import { PrepareHotelAccessCredentialUseCase } from './prepare-hotel-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class PrepareHotelAccessCredentialController {
  constructor(
    private readonly prepareHotelAccessCredentialUseCase: PrepareHotelAccessCredentialUseCase,
  ) {}

  @Post('extensions/hotel/access-credentials/prepare')
  @Version('1')
  @RequireRights('hotel.checkin.create')
  @ApiOperation({
    summary:
      'Prepare KEYCARD_OFFLINE UPSM for an existing hotel reservation policy',
  })
  async prepare(
    @Body() dto: PrepareHotelAccessCredentialDto,
  ): Promise<PrepareHotelCheckInResDto> {
    return this.prepareHotelAccessCredentialUseCase.execute(dto);
  }
}
