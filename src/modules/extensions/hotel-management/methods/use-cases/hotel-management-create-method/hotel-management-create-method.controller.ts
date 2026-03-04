import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreateMethodDto } from './hotel-management-create-method.dto';
import { HotelManagementCreateMethodUseCase } from './hotel-management-create-method.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementCreateMethodController {
  constructor(
    private readonly hotelManagementCreateMethodUseCase: HotelManagementCreateMethodUseCase,
  ) {}

  @Post('extensions/hotel-management/methods')
  @Version('1')
  @ApiOperation({
    summary: 'Create hotel management method',
  })
  async createMethod(
    @Body() dto: HotelManagementCreateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    return await this.hotelManagementCreateMethodUseCase.execute(dto);
  }
}
