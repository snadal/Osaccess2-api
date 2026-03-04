import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementGetPermissionDto } from './hotel-management-get-permission.dto';
import { HotelManagementGetPermissionUseCase } from './hotel-management-get-permission.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementGetPermissionController {
  constructor(
    private readonly hotelManagementGetPermissionUseCase: HotelManagementGetPermissionUseCase,
  ) {}

  @Get('extensions/hotel-management/permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get hotel management permission by id',
  })
  async getPermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<HotelManagementGetPermissionDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Permission>> {
    return this.hotelManagementGetPermissionUseCase.execute({
      ...(query as any),
      id,
    });
  }
}
