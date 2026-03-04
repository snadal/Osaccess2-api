import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListKeysDto } from './hotel-management-list-keys.dto';
import { HotelManagementListKeysUseCase } from './hotel-management-list-keys.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementListKeysController {
  constructor(
    private readonly hotelManagementListKeysUseCase: HotelManagementListKeysUseCase,
  ) {}

  @Get('extensions/hotel-management/keys')
  @Version('1')
  @ApiOperation({
    summary: 'List hotel management keys',
  })
  async listKeys(
    @Query() dto: HotelManagementListKeysDto,
  ): Promise<CommonListResponseDto<Key>> {
    return await this.hotelManagementListKeysUseCase.execute(dto);
  }
}
