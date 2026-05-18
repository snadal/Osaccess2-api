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
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelUpdateAccessKeyDto } from './hotel-update-access-key.dto';
import { HotelUpdateAccessKeyUseCase } from './hotel-update-access-key.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelUpdateAccessKeyController {
  constructor(
    private readonly hotelUpdateAccessKeyUseCase: HotelUpdateAccessKeyUseCase,
  ) {}

  @Put('extensions/hotel/access-keys/:id')
  @Version('1')
  @RequireRights('hotel.checkin.update')
  @ApiOperation({
    summary: 'Update hotel management access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelUpdateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    dto.id = id;
    return await this.hotelUpdateAccessKeyUseCase.execute(dto);
  }
}
