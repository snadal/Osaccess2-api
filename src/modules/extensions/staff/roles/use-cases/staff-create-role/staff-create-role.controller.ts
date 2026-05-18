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
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffCreateRoleDto } from './staff-create-role.dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffCreateRoleController {
  constructor(private readonly createRoleUseCase: CreateRoleUseCase) {}

  @Post('extensions/staff/roles')
  @Version('1')
  @RequireRights('staff.roles.create')
  @ApiOperation({
    summary: 'Create staff management role',
  })
  @HttpCode(HttpStatus.CREATED)
  async createStaffRole(
    @Body() dto: StaffCreateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    return this.createRoleUseCase.execute({
      ...(dto as any),
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    } as CreateRoleDto);
  }
}
