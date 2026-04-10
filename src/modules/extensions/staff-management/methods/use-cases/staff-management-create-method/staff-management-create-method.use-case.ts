import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { CreateMethodUseCase } from 'src/modules/core/methods/use-cases/create-method/create-method.use-case';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementCreateMethodDto } from './staff-management-create-method.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementCreateMethodUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createMethodUseCase: CreateMethodUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
  ) {}

  async execute(
    dto: StaffManagementCreateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { permissionId } = dto;
    if (!permissionId) {
      throw new BadRequestException('permissionId is required');
    }

    const permissionResponse = await this.getPermissionUseCase.execute({
      id: permissionId,
    });
    const permission = permissionResponse.data;

    if (
      permission.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new BadRequestException(
        'Permission does not belong to Staff Management extension.',
      );
    }

    return this.createMethodUseCase.execute({
      ...dto,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT,
    });
  }
}
