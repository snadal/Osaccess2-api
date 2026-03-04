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
import { DeleteKeyDto } from 'src/modules/core/keys/use-cases/delete-key/delete-key.dto';
import { DeleteKeyUseCase } from 'src/modules/core/keys/use-cases/delete-key/delete-key.use-case';
import { GetKeyUseCase } from 'src/modules/core/keys/use-cases/get-key/get-key.use-case';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { StaffManagementDeleteKeyDto } from './staff-management-delete-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementDeleteKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getKeyUseCase: GetKeyUseCase,
    private readonly deleteKeyUseCase: DeleteKeyUseCase,
  ) {}

  async execute(
    dto: StaffManagementDeleteKeyDto,
  ): Promise<CommonDeleteResponseDto> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('Key id is required');
    }

    const keyResponse = await this.getKeyUseCase.execute({ id });
    const key = keyResponse.data;

    if (
      key.extension !== EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Key does not belong to Staff Management extension.',
      );
    }

    return this.deleteKeyUseCase.execute({ id } as DeleteKeyDto);
  }
}
