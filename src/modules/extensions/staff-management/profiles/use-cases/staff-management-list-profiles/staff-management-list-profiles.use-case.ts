import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import {
  Profile,
  PROFILE_ENTITY_FIELDS_ENUM,
} from 'src/modules/core/profiles/entities/profile.entity';
import { ListProfilesDto } from 'src/modules/core/profiles/use-cases/list-profiles/list-profiles.dto';
import { ListProfilesUseCase } from 'src/modules/core/profiles/use-cases/list-profiles/list-profiles.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/shared/common/dto/common-pagination.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListProfilesUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listProfilesUseCase: ListProfilesUseCase,
  ) {}

  async execute(dto: ListProfilesDto): Promise<CommonListResponseDto<Profile>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    return this.listProfilesUseCase.execute({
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
          : [PROFILE_ENTITY_FIELDS_ENUM.ID, PROFILE_ENTITY_FIELDS_ENUM.NAME],
      order: dto.order ?? COMMON_PAGINATION_ORDER_ENUM.DESC,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
