import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UnprocessableEntityException,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Role } from 'src/modules/core/iam/roles/entities/roles.entity';
import { GetRoleDto } from 'src/modules/core/iam/roles/use-cases/get-role/get-role.dto';
import { GetRoleUseCase } from 'src/modules/core/iam/roles/use-cases/get-role/get-role.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetRoleController {
  constructor(private readonly getRoleUseCase: GetRoleUseCase) {}

  @Get('extensions/staff-management/roles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management role by id',
  })
  async getStaffManagementRoleById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<GetRoleDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Role>> {
    const response = await this.getRoleUseCase.execute({
      ...(query as any),
      id,
    });

    if (
      response.data.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Role does not belong to Staff Management extension.',
      );
    }

    return response as CommonSingleResponseDto<Role>;
  }
}
