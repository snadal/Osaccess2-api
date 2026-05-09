import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelListAccessKeysDto } from './hotel-list-access-keys.dto';
import { HotelListAccessKeysUseCase } from './hotel-list-access-keys.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelListAccessKeysController {
  constructor(
    private readonly hotelListAccessKeysUseCase: HotelListAccessKeysUseCase,
  ) {}

  @Get('extensions/hotel/access-keys')
  @Version('1')
  @ApiOperation({
    summary: 'List hotel management access-keys',
  })
  async listAccessKeys(
    @Query() dto: HotelListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    return await this.hotelListAccessKeysUseCase.execute(dto);
  }
}
