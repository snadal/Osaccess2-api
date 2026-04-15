import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { ListAccessKeysUseCase } from 'src/modules/core/access/access-keys/use-cases/list-access-keys/list-access-keys.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementListAccessKeysDto } from './staff-management-list-access-keys.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListAccessKeysUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listAccessKeysUseCase: ListAccessKeysUseCase,
  ) {}

  async execute(
    dto: StaffManagementListAccessKeysDto,
  ): Promise<CommonListResponseDto<AccessKey>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listAccessKeysUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
