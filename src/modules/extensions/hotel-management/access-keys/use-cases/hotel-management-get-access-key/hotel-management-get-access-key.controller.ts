import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementGetAccessKeyDto } from './hotel-management-get-access-key.dto';
import { HotelManagementGetAccessKeyUseCase } from './hotel-management-get-access-key.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGetAccessKeyController {
  constructor(
    private readonly hotelManagementGetAccessKeyUseCase: HotelManagementGetAccessKeyUseCase,
  ) {}

  @Get('extensions/hotel-management/access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management access-key by id',
  })
  async getAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelManagementGetAccessKeyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.hotelManagementGetAccessKeyUseCase.execute({
      ...query,
      id,
    });
  }
}
