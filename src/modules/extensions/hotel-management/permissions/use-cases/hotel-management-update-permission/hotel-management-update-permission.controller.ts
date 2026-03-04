import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdatePermissionDto } from './hotel-management-update-permission.dto';
import { HotelManagementUpdatePermissionUseCase } from './hotel-management-update-permission.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementUpdatePermissionController {
  constructor(
    private readonly hotelManagementUpdatePermissionUseCase: HotelManagementUpdatePermissionUseCase,
  ) {}

  @Put('extensions/hotel-management/permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update hotel management permission by id',
  })
  @HttpCode(HttpStatus.OK)
  async updatePermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: HotelManagementUpdatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    return this.hotelManagementUpdatePermissionUseCase.execute({
      ...(dto as any),
      id,
    });
  }
}
