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
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffDeleteRoleController {
  constructor(
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly deleteRoleUseCase: DeleteRoleUseCase,
  ) {}

  @Delete('extensions/staff/roles/:id')
  @Version('1')
  @RequireRights('staff.roles.delete')
  @ApiOperation({
    summary: 'Delete staff management role by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteStaffRoleById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const current = await this.getRoleUseCase.execute({ id });

    if (current.data.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'Role does not belong to Staff extension.',
      );
    }

    return this.deleteRoleUseCase.execute({ id });
  }
}
