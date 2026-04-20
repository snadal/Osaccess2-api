import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { ListAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/list-access-policy/list-access-policy.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementListAccessPoliciesDto } from './staff-management-list-access-policies.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListAccessPoliciesUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listAccessPolicyUseCase: ListAccessPolicyUseCase,
  ) {}

  async execute(
    dto: StaffManagementListAccessPoliciesDto,
  ): Promise<CommonListResponseDto<AccessPolicy>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listAccessPolicyUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
