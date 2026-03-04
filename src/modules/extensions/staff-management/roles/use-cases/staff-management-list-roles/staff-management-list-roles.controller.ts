import { Controller, Get, Query, Version } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Role } from 'src/modules/core/roles/entities/roles.entity';
import { ListRolesDto } from 'src/modules/core/roles/use-cases/list-roles/list-roles.dto';
import { ListRolesUseCase } from 'src/modules/core/roles/use-cases/list-roles/list-roles.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListRolesController {
  constructor(private readonly listRolesUseCase: ListRolesUseCase) {}

  @Get('extensions/staff-management/roles')
  @Version('1')
  async listStaffManagementRoles(
    @Query() dto: ListRolesDto,
  ): Promise<CommonListResponseDto<Role>> {
    const response = await this.listRolesUseCase.execute(dto);

    const filteredRoles = response.data.filter(
      role =>
        role.extension ===
        EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    );

    return {
      ...response,
      data: filteredRoles,
      meta: response.meta?.pagination
        ? {
            ...response.meta,
            pagination: {
              ...response.meta.pagination,
              total: filteredRoles.length,
              totalPages:
                response.meta.pagination.limit > 0
                  ? Math.ceil(
                      filteredRoles.length / response.meta.pagination.limit,
                    )
                  : response.meta.pagination.totalPages,
            },
          }
        : response.meta,
    };
  }
}
