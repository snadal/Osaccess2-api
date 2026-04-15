import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { GetAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/get-access-key/get-access-key.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetAccessKeyDto } from './staff-management-get-access-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGetAccessKeyUseCase {
  constructor(private readonly getAccessKeyUseCase: GetAccessKeyUseCase) {}

  async execute(
    dto: StaffManagementGetAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    const response = await this.getAccessKeyUseCase.execute(dto);
    const key = response.data;

    if (
      key.extension !== EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessKey does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
