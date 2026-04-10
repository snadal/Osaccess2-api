import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { ListKeysUseCase } from 'src/modules/core/keys/use-cases/list-keys/list-keys.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementListKeysDto } from './staff-management-list-keys.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListKeysUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listKeysUseCase: ListKeysUseCase,
  ) {}

  async execute(
    dto: StaffManagementListKeysDto,
  ): Promise<CommonListResponseDto<Key>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listKeysUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
