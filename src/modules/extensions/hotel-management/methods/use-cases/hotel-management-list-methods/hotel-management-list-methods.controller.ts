import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListMethodsDto } from './hotel-management-list-methods.dto';
import { HotelManagementListMethodsUseCase } from './hotel-management-list-methods.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementListMethodsController {
  constructor(
    private readonly hotelManagementListMethodsUseCase: HotelManagementListMethodsUseCase,
  ) {}

  @Get('extensions/hotel-management/methods')
  @Version('1')
  @ApiOperation({
    summary: 'List hotel management methods',
  })
  async listMethods(
    @Query() dto: HotelManagementListMethodsDto,
  ): Promise<CommonListResponseDto<Method>> {
    return await this.hotelManagementListMethodsUseCase.execute(dto);
  }
}
