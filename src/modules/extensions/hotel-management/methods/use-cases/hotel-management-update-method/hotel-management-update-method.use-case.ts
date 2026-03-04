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
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { UpdateMethodDto } from 'src/modules/core/methods/use-cases/update-method/update-method.dto';
import { UpdateMethodUseCase } from 'src/modules/core/methods/use-cases/update-method/update-method.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelManagementUpdateMethodDto } from './hotel-management-update-method.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementUpdateMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly updateMethodUseCase: UpdateMethodUseCase,
  ) {}

  async execute(
    dto: HotelManagementUpdateMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('Method id is required');
    }

    const methodResponse = await this.getMethodUseCase.execute({ id });
    const method = methodResponse.data;

    if (
      method.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Method does not belong to Hotel Management extension.',
      );
    }

    const { extension, ...rest } = dto as any;

    return this.updateMethodUseCase.execute(rest as UpdateMethodDto);
  }
}
