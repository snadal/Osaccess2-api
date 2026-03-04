import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreatePermissionDto } from './hotel-management-create-permission.dto';
import { HotelManagementCreatePermissionUseCase } from './hotel-management-create-permission.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementCreatePermissionController {
  constructor(
    private readonly hotelManagementCreatePermissionUseCase: HotelManagementCreatePermissionUseCase,
  ) {}

  @Post('extensions/hotel-management/permissions')
  @Version('1')
  @ApiOperation({
    summary: 'Create hotel management permission',
  })
  @HttpCode(HttpStatus.CREATED)
  async createPermission(
    @Body() dto: HotelManagementCreatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    return this.hotelManagementCreatePermissionUseCase.execute(dto);
  }
}
