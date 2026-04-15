import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Role } from 'src/modules/core/iam/roles/entities/roles.entity';
import { CreateRoleDto } from 'src/modules/core/iam/roles/use-cases/create-role/create-role.dto';
import { CreateRoleUseCase } from 'src/modules/core/iam/roles/use-cases/create-role/create-role.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementCreateRoleDto } from './staff-management-create-role.dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementCreateRoleController {
  constructor(private readonly createRoleUseCase: CreateRoleUseCase) {}

  @Post('extensions/staff-management/roles')
  @Version('1')
  @ApiOperation({
    summary: 'Create staff management role',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffManagementRole(
    @Body() dto: StaffManagementCreateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    return this.createRoleUseCase.execute({
      ...(dto as any),
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    } as CreateRoleDto);
  }
}
