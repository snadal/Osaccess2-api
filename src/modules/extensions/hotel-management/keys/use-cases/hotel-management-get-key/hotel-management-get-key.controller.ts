import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementGetKeyDto } from './hotel-management-get-key.dto';
import { HotelManagementGetKeyUseCase } from './hotel-management-get-key.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGetKeyController {
  constructor(
    private readonly hotelManagementGetKeyUseCase: HotelManagementGetKeyUseCase,
  ) {}

  @Get('extensions/hotel-management/keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management key by id',
  })
  async getKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelManagementGetKeyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Key>> {
    return await this.hotelManagementGetKeyUseCase.execute({
      ...query,
      id,
    });
  }
}
