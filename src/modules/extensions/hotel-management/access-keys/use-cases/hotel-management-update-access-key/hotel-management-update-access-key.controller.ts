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
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateAccessKeyDto } from './hotel-management-update-access-key.dto';
import { HotelManagementUpdateAccessKeyUseCase } from './hotel-management-update-access-key.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementUpdateAccessKeyController {
  constructor(
    private readonly hotelManagementUpdateAccessKeyUseCase: HotelManagementUpdateAccessKeyUseCase,
  ) {}

  @Put('extensions/hotel-management/access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update hotel management access-key by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementUpdateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    dto.id = id;
    return await this.hotelManagementUpdateAccessKeyUseCase.execute(dto);
  }
}
