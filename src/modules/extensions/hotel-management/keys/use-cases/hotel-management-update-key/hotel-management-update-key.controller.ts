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
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateKeyDto } from './hotel-management-update-key.dto';
import { HotelManagementUpdateKeyUseCase } from './hotel-management-update-key.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementUpdateKeyController {
  constructor(
    private readonly hotelManagementUpdateKeyUseCase: HotelManagementUpdateKeyUseCase,
  ) {}

  @Put('extensions/hotel-management/keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update hotel management key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementUpdateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    dto.id = id;
    return await this.hotelManagementUpdateKeyUseCase.execute(dto);
  }
}
