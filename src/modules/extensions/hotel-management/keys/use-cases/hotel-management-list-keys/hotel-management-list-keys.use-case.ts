import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { ListKeysUseCase } from 'src/modules/core/keys/use-cases/list-keys/list-keys.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListKeysDto } from './hotel-management-list-keys.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementListKeysUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly listKeysUseCase: ListKeysUseCase,
  ) {}

  async execute(
    dto: HotelManagementListKeysDto,
  ): Promise<CommonListResponseDto<Key>> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listKeysUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT],
    });
  }
}
