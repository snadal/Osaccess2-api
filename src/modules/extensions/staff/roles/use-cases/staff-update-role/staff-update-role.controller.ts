import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Role } from 'src/modules/core/iam/roles/entities/roles.entity';
import { GetRoleUseCase } from 'src/modules/core/iam/roles/use-cases/get-role/get-role.use-case';
import { UpdateRoleDto } from 'src/modules/core/iam/roles/use-cases/update-role/update-role.dto';
import { UpdateRoleUseCase } from 'src/modules/core/iam/roles/use-cases/update-role/update-role.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffUpdateRoleDto } from './staff-update-role.dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffUpdateRoleController {
  constructor(
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly updateRoleUseCase: UpdateRoleUseCase,
  ) {}

  @Put('extensions/staff/roles/:id')
  @Version('1')
  @RequireRights('staff.roles.update')
  @ApiOperation({
    summary: 'Update staff management role by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffRoleById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    const current = await this.getRoleUseCase.execute({ id });

    if (current.data.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'Role does not belong to Staff extension.',
      );
    }

    const merged: UpdateRoleDto = { ...dto, id };
    const { extension: _extension, ...rest } = merged;
    return this.updateRoleUseCase.execute(rest as UpdateRoleDto);
  }
}
