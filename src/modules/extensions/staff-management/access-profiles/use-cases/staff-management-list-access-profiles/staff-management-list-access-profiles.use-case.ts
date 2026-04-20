import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import {
  ACCESS_PROFILE_ENTITY_FIELDS_ENUM,
  AccessProfile,
} from 'src/modules/core/access/access-profiles/entities/access-profile.entity';
import { ListAccessProfilesDto } from 'src/modules/core/access/access-profiles/use-cases/list-access-profiles/list-access-profiles.dto';
import { ListAccessProfilesUseCase } from 'src/modules/core/access/access-profiles/use-cases/list-access-profiles/list-access-profiles.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/shared/common/dto/common-pagination.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListAccessProfilesUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listAccessProfilesUseCase: ListAccessProfilesUseCase,
  ) {}

  async execute(
    dto: ListAccessProfilesDto,
  ): Promise<CommonListResponseDto<AccessProfile>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    return this.listAccessProfilesUseCase.execute({
      ...(dto as any),
      limit:
        dto.limit === null ||
        dto.limit === undefined ||
        dto.limit <= 0 ||
        dto.limit === -1
          ? 30
          : dto.limit,
      page:
        dto.page === null || dto.page === undefined || dto.page <= 0
          ? 1
          : dto.page,
      fields:
        dto.fields && dto.fields.length > 0
          ? dto.fields
          : [
              ACCESS_PROFILE_ENTITY_FIELDS_ENUM.ID,
              ACCESS_PROFILE_ENTITY_FIELDS_ENUM.NAME,
            ],
      order: dto.order ?? COMMON_PAGINATION_ORDER_ENUM.DESC,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
