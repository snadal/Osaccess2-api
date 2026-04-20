import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetAccessCredentialDto } from './staff-management-get-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGetAccessCredentialUseCase {
  constructor(
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  async execute(
    dto: StaffManagementGetAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const response = await this.getAccessCredentialUseCase.execute(dto);
    const accessCredential = response.data;

    if (
      accessCredential.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessCredential does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
