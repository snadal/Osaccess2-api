import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { DeletePermissionDto } from 'src/modules/core/permissions/use-cases/delete-permission/delete-permission.dto';
import { DeletePermissionUseCase } from 'src/modules/core/permissions/use-cases/delete-permission/delete-permission.use-case';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementDeletePermissionDto } from './staff-management-delete-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementDeletePermissionUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly deletePermissionUseCase: DeletePermissionUseCase,
  ) {}

  async execute(
    dto: StaffManagementDeletePermissionDto,
  ): Promise<CommonDeleteResponseDto> {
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

    return this.deletePermissionUseCase.execute({ id } as DeletePermissionDto);
  }
}
