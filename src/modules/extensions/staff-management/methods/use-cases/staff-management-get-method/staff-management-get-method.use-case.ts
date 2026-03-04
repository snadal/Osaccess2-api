import {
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
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetMethodDto } from './staff-management-get-method.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGetMethodUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) {}

  async execute(
    dto: StaffManagementGetMethodDto,
  ): Promise<CommonSingleResponseDto<Method>> {
    const response = await this.getMethodUseCase.execute(dto);
    const method = response.data;

    if (
      method.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Method does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
