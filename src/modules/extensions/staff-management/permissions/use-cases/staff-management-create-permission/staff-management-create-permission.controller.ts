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

import { StaffManagementCreatePermissionDto } from './staff-management-create-permission.dto';
import { StaffManagementCreatePermissionUseCase } from './staff-management-create-permission.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreatePermissionController {
  constructor(
    private readonly staffManagementCreatePermissionUseCase: StaffManagementCreatePermissionUseCase,
  ) {}

  @Post('extensions/staff-management/permissions')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management permission',
  })
  @HttpCode(HttpStatus.CREATED)
  async createPermission(
    @Body() dto: StaffManagementCreatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    return this.staffManagementCreatePermissionUseCase.execute(dto);
  }
}
