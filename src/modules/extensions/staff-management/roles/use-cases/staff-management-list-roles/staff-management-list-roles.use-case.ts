import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Role } from 'src/modules/core/roles/entities/roles.entity';
import { ListRolesDto } from 'src/modules/core/roles/use-cases/list-roles/list-roles.dto';
import { ListRolesUseCase } from 'src/modules/core/roles/use-cases/list-roles/list-roles.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/shared/common/dto/common-pagination.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListRolesUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly listRolesUseCase: ListRolesUseCase,
  ) {}

  async execute(dto: ListRolesDto): Promise<CommonListResponseDto<Role>> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    return this.listRolesUseCase.execute({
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
          : (['id', 'name'] as any),
      order: dto.order ?? COMMON_PAGINATION_ORDER_ENUM.DESC,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
