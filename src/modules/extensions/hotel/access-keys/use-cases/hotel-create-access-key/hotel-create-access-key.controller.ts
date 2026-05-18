import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelCreateAccessKeyDto } from './hotel-create-access-key.dto';
import { HotelCreateAccessKeyUseCase } from './hotel-create-access-key.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelCreateAccessKeyController {
  constructor(
    private readonly hotelCreateAccessKeyUseCase: HotelCreateAccessKeyUseCase,
  ) {}

  @Post('extensions/hotel/access-keys')
  @Version('1')
  @RequireRights('hotel.checkin.create')
  @ApiOperation({
    summary: 'Create hotel management access-key',
  })
  async createAccessKey(
    @Body() dto: HotelCreateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.hotelCreateAccessKeyUseCase.execute(dto);
  }
}
