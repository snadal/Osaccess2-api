import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Permission } from 'src/modules/core/permissions/entities/permission.entity';
import { ListPermissionUseCase } from 'src/modules/core/permissions/use-cases/list-permission/list-permission.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto/common-response.dto';

import { HotelManagementListReservationsDto } from './hotel-management-list-reservations.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementListReservationsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly listPermissionUseCase: ListPermissionUseCase,
  ) {}

  async execute(
    dto: HotelManagementListReservationsDto,
  ): Promise<CommonListResponseDto<Permission>> {
    const tenant = this.request.tenant;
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
