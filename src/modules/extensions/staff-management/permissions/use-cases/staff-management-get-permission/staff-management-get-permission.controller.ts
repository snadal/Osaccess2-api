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

import { StaffManagementGetPermissionDto } from './staff-management-get-permission.dto';
import { StaffManagementGetPermissionUseCase } from './staff-management-get-permission.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetPermissionController {
  constructor(
    private readonly staffManagementGetPermissionUseCase: StaffManagementGetPermissionUseCase,
  ) {}

  @Get('extensions/staff-management/permissions/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management permission by id',
  })
  async getPermissionById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffManagementGetPermissionDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Permission>> {
    return this.staffManagementGetPermissionUseCase.execute({
      ...(query as any),
      id,
    });
  }
}
