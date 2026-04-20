import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DeleteAccessPolicyDto } from 'src/modules/core/access/access-policies/use-cases/delete-access-policy/delete-access-policy.dto';
import { DeleteAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/delete-access-policy/delete-access-policy.use-case';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementDeleteAccessPolicyDto } from './staff-management-delete-access-policy.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementDeleteAccessPolicyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly deleteAccessPolicyUseCase: DeleteAccessPolicyUseCase,
  ) {}

  async execute(
    dto: StaffManagementDeleteAccessPolicyDto,
  ): Promise<CommonDeleteResponseDto> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('AccessPolicy id is required');
    }

    const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
      id,
    });
    const accessPolicy = accessPolicyResponse.data;

    if (
      accessPolicy.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessPolicy does not belong to Staff Management extension.',
      );
    }

    return this.deleteAccessPolicyUseCase.execute({
      id,
    } as DeleteAccessPolicyDto);
  }
}
