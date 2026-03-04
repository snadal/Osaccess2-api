import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { ListMethodsUseCase } from 'src/modules/core/methods/use-cases/list-methods/list-methods.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { HotelManagementListMethodsDto } from './hotel-management-list-methods.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementListMethodsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly listMethodsUseCase: ListMethodsUseCase,
  ) {}

  async execute(
    dto: HotelManagementListMethodsDto,
  ): Promise<CommonListResponseDto<Method>> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listMethodsUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT],
    });
  }
}
