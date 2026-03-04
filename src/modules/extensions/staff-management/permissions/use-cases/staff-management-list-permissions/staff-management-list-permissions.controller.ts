import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListPermissionsDto } from './staff-management-list-permissions.dto';
import { StaffManagementListPermissionsUseCase } from './staff-management-list-permissions.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListPermissionsController {
  constructor(
    private readonly staffManagementListPermissionsUseCase: StaffManagementListPermissionsUseCase,
  ) {}

  @Get('extensions/staff-management/permissions')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management permissions',
  })
  async listPermissions(
    @Query() dto: StaffManagementListPermissionsDto,
  ): Promise<CommonListResponseDto<Permission>> {
    return this.staffManagementListPermissionsUseCase.execute(dto);
  }
}
