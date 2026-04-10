import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { UpdatePermissionDto } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.dto';
import { UpdatePermissionUseCase } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementUpdatePermissionDto } from './staff-management-update-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementUpdatePermissionUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly updatePermissionUseCase: UpdatePermissionUseCase,
  ) {}

  async execute(
    dto: StaffManagementUpdatePermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('Permission id is required');
    }

    const permissionResponse = await this.getPermissionUseCase.execute({ id });
    const permission = permissionResponse.data;

    if (
      permission.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Permission does not belong to Staff Management extension.',
      );
    }

    const { extension, ...rest } = dto as any;

    return this.updatePermissionUseCase.execute(rest as UpdatePermissionDto);
  }
}
