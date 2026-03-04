import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreateKeyDto } from './hotel-management-create-key.dto';
import { HotelManagementCreateKeyUseCase } from './hotel-management-create-key.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementCreateKeyController {
  constructor(
    private readonly hotelManagementCreateKeyUseCase: HotelManagementCreateKeyUseCase,
  ) {}

  @Post('extensions/hotel-management/keys')
  @Version('1')
  @ApiOperation({
    summary: 'Create hotel management key',
  })
  async createKey(
    @Body() dto: HotelManagementCreateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    return await this.hotelManagementCreateKeyUseCase.execute(dto);
  }
}
