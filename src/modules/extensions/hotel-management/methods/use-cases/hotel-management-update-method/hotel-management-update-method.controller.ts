import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateMethodDto } from './hotel-management-update-method.dto';
import { HotelManagementUpdateMethodUseCase } from './hotel-management-update-method.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementUpdateMethodController {
  constructor(
    private readonly hotelManagementUpdateMethodUseCase: HotelManagementUpdateMethodUseCase,
  ) {}

  @Put('extensions/hotel-management/methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update hotel management method by id',
  })
  async updateMethodById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementUpdateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    dto.id = id;
    return await this.hotelManagementUpdateMethodUseCase.execute(dto);
  }
}
