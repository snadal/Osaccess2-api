import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import {
  User,
  USER_ENTITY_FIELDS_ENUM,
} from 'src/modules/core/iam/users/entities/user.entity';
import { ListUsersUseCase } from 'src/modules/core/iam/users/use-cases/list-users/list-users.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/shared/common/dto/common-pagination.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementListUsersDto } from './staff-management-list-users.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListUsersUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listUsersUseCase: ListUsersUseCase,
  ) {}

  async execute(
    dto: StaffManagementListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listUsersUseCase.execute({
      ...rest,
      // Enforce sane pagination defaults for staff list views.
      limit:
        rest.limit === null ||
        rest.limit === undefined ||
        rest.limit <= 0 ||
        rest.limit === -1
          ? 30
          : rest.limit,
      page:
        rest.page === null || rest.page === undefined || rest.page <= 0
          ? 1
          : rest.page,
      // Default to a lightweight projection for list/table screens.
      fields:
        rest.fields && rest.fields.length > 0
          ? rest.fields
          : [
              USER_ENTITY_FIELDS_ENUM.ID,
              USER_ENTITY_FIELDS_ENUM.NAME,
              USER_ENTITY_FIELDS_ENUM.EMAIL,
              USER_ENTITY_FIELDS_ENUM.PHONE_NUMBER,
              USER_ENTITY_FIELDS_ENUM.IS_ACTIVE,
              USER_ENTITY_FIELDS_ENUM.UPDATED_AT,
              USER_ENTITY_FIELDS_ENUM.LAST_ACTIVITY_AT,
            ],
      // Newest first by default.
      order: rest.order ?? COMMON_PAGINATION_ORDER_ENUM.DESC,
      // Do not include relations by default on list.
      includeRelations: rest.includeRelations,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
