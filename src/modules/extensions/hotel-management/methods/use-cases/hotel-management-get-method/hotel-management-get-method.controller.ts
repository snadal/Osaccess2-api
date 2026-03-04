import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementGetMethodDto } from './hotel-management-get-method.dto';
import { HotelManagementGetMethodUseCase } from './hotel-management-get-method.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGetMethodController {
  constructor(
    private readonly hotelManagementGetMethodUseCase: HotelManagementGetMethodUseCase,
  ) {}

  @Get('extensions/hotel-management/methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management method by id',
  })
  async getMethodById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelManagementGetMethodDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Method>> {
    return await this.hotelManagementGetMethodUseCase.execute({
      ...query,
      id,
    });
  }
}
