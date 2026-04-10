import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementCreatePermissionDto } from './hotel-management-create-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementCreatePermissionUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createPermissionUseCase: CreatePermissionUseCase,
  ) {}

  async execute(
    dto: HotelManagementCreatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    const tenant = this.requestContext.tenant;
    const userFromRequest = this.requestContext.currentUser;

    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }
    if (!userFromRequest?.id) {
      throw new BadRequestException('Authenticated user not found');
    }

    return this.createPermissionUseCase.execute({
      ...dto,
      createdById: userFromRequest.id,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
    } as any);
  }
}
