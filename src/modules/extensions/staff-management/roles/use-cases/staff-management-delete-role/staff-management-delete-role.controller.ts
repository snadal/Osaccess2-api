import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { DeleteRoleUseCase } from 'src/modules/core/iam/roles/use-cases/delete-role/delete-role.use-case';
import { GetRoleUseCase } from 'src/modules/core/iam/roles/use-cases/get-role/get-role.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteRoleController {
  constructor(
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly deleteRoleUseCase: DeleteRoleUseCase,
  ) {}

  @Delete('extensions/staff-management/roles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management role by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffManagementRoleById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const current = await this.getRoleUseCase.execute({ id });

    if (
      current.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Role does not belong to Staff Management extension.',
      );
    }

    return this.deleteRoleUseCase.execute({ id });
  }
}
