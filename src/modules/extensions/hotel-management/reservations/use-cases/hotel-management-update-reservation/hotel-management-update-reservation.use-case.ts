import {
  BadRequestException,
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
import { UpdatePermissionDto } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.dto';
import { UpdatePermissionUseCase } from 'src/modules/core/permissions/use-cases/update-permission/update-permission.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateReservationDto } from './hotel-management-update-reservation.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementUpdateReservationUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getPermissionUseCase: GetPermissionUseCase,
    private readonly updatePermissionUseCase: UpdatePermissionUseCase,
  ) {}

  async execute(
    dto: HotelManagementUpdateReservationDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    const tenant = this.request.tenant;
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
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Permission does not belong to Hotel Management extension.',
      );
    }

    const { extension, ...rest } = dto as any;

    return this.updatePermissionUseCase.execute(rest as UpdatePermissionDto);
  }
}
