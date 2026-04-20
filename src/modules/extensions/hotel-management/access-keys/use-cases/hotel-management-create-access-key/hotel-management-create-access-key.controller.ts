import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreateAccessKeyDto } from './hotel-management-create-access-key.dto';
import { HotelManagementCreateAccessKeyUseCase } from './hotel-management-create-access-key.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementCreateAccessKeyController {
  constructor(
    private readonly hotelManagementCreateAccessKeyUseCase: HotelManagementCreateAccessKeyUseCase,
  ) {}

  @Post('extensions/hotel-management/access-keys')
  @Version('1')
  @ApiOperation({
    summary: 'Create hotel management access-key',
  })
  async createAccessKey(
    @Body() dto: HotelManagementCreateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.hotelManagementCreateAccessKeyUseCase.execute(dto);
  }
}
