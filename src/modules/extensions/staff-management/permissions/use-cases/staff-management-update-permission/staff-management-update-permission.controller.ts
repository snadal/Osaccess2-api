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

import { StaffManagementUpdatePermissionDto } from './staff-management-update-permission.dto';
import { StaffManagementUpdatePermissionUseCase } from './staff-management-update-permission.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdatePermissionController {
  constructor(
    private readonly staffManagementUpdatePermissionUseCase: StaffManagementUpdatePermissionUseCase,
  ) {}

  @Put('extensions/staff-management/permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management permission by id',
  })
  @HttpCode(HttpStatus.OK)
  async updatePermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    return this.staffManagementUpdatePermissionUseCase.execute({
      ...(dto as any),
      id,
    });
  }
}
