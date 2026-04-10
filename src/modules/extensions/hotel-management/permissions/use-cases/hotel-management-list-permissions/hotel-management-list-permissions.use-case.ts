import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { ListPermissionUseCase } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementListPermissionsDto } from './hotel-management-list-permissions.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementListPermissionsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listPermissionUseCase: ListPermissionUseCase,
  ) {}

  async execute(
    dto: HotelManagementListPermissionsDto,
  ): Promise<CommonListResponseDto<Permission>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listPermissionUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT],
    });
  }
}
