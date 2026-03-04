import {
  Inject,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { GetKeyUseCase } from 'src/modules/core/keys/use-cases/get-key/get-key.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetKeyDto } from './staff-management-get-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGetKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getKeyUseCase: GetKeyUseCase,
  ) {}

  async execute(
    dto: StaffManagementGetKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    const response = await this.getKeyUseCase.execute(dto);
    const key = response.data;

    if (
      key.extension !== EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Key does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
