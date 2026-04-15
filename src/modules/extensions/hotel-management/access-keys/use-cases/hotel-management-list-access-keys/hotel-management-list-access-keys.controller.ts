import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListAccessKeysDto } from './hotel-management-list-access-keys.dto';
import { HotelManagementListAccessKeysUseCase } from './hotel-management-list-access-keys.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementListAccessKeysController {
  constructor(
    private readonly hotelManagementListAccessKeysUseCase: HotelManagementListAccessKeysUseCase,
  ) {}

  @Get('extensions/hotel-management/access-keys')
  @Version('1')
  @ApiOperation({
    summary: 'List hotel management access-keys',
  })
  async listAccessKeys(
    @Query() dto: HotelManagementListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    return await this.hotelManagementListAccessKeysUseCase.execute(dto);
  }
}
