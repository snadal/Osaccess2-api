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

import { HotelGetAccessKeyDto } from './hotel-get-access-key.dto';
import { HotelGetAccessKeyUseCase } from './hotel-get-access-key.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelGetAccessKeyController {
  constructor(
    private readonly hotelGetAccessKeyUseCase: HotelGetAccessKeyUseCase,
  ) {}

  @Get('extensions/hotel/access-keys/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management access-key by id',
  })
  async getAccessKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelGetAccessKeyDto, 'id'>,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    return await this.hotelGetAccessKeyUseCase.execute({
      ...query,
      id,
    });
  }
}
