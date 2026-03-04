import {
  Inject,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { GetPermissionUseCase } from 'src/modules/core/permissions/use-cases/get-permission/get-permission.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetPermissionDto } from './staff-management-get-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGetPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getPermissionUseCase: GetPermissionUseCase,
  ) {}

  async execute(
    dto: StaffManagementGetPermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    const response = await this.getPermissionUseCase.execute(dto);
    const permission = response.data;

    if (
      permission.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Permission does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
