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
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementUpdateRoleDto } from './staff-management-update-role.dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementUpdateRoleController {
  constructor(
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly updateRoleUseCase: UpdateRoleUseCase,
  ) {}

  @Put('extensions/staff-management/roles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management role by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffManagementRoleById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffManagementUpdateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    const current = await this.getRoleUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Role does not belong to Staff Management extension.',
      );
    }

    const dtoWithId = { ...(dto as any), id } as UpdateRoleDto;
    const { extension, ...rest } = dtoWithId as any;
    return this.updateRoleUseCase.execute(rest as UpdateRoleDto);
  }
}
