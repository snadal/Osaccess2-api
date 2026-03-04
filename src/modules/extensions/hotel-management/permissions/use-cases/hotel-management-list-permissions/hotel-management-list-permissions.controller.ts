import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListPermissionsDto } from './hotel-management-list-permissions.dto';
import { HotelManagementListPermissionsUseCase } from './hotel-management-list-permissions.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class HotelManagementListPermissionsController {
  constructor(
    private readonly hotelManagementListPermissionsUseCase: HotelManagementListPermissionsUseCase,
  ) {}

  @Get('extensions/hotel-management/permissions')
  @Version('1')
  @ApiOperation({
    summary: 'List hotel management permissions',
  })
  async listPermissions(
    @Query() dto: HotelManagementListPermissionsDto,
  ): Promise<CommonListResponseDto<Permission>> {
    return this.hotelManagementListPermissionsUseCase.execute(dto);
  }
}
