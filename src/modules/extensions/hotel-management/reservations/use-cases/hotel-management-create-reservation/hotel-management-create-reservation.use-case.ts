import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { CreatePermissionUseCase } from 'src/modules/core/permissions/use-cases/create-permission/create-permission.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementCreateReservationDto } from './hotel-management-create-reservation.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementCreateReservationUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly createPermissionUseCase: CreatePermissionUseCase,
  ) {}

  async execute(
    dto: HotelManagementCreateReservationDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    const tenant = this.request.tenant;
    const userFromRequest = (this.request as any).user;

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
      isReserved: true,
    });
  }
}
