import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetAccessPolicyDto } from './staff-management-get-access-policy.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementGetAccessPolicyUseCase {
  constructor(
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
  ) {}

  async execute(
    dto: StaffManagementGetAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    const response = await this.getAccessPolicyUseCase.execute(dto);
    const accessPolicy = response.data;

    if (
      accessPolicy.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessPolicy does not belong to Staff Management extension.',
      );
    }

    return response;
  }
}
