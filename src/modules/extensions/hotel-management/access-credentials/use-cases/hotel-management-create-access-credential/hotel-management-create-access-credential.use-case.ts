import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { CreateAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/create-access-credential/create-access-credential.use-case';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementCreateAccessCredentialDto } from './hotel-management-create-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementCreateAccessCredentialUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createAccessCredentialUseCase: CreateAccessCredentialUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
  ) {}

  async execute(
    dto: HotelManagementCreateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { accessPolicyId } = dto;
    if (!accessPolicyId) {
      throw new BadRequestException('access-policyId is required');
    }

    const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
      id: accessPolicyId,
    });
    const accessPolicy = accessPolicyResponse.data;

    if (
      accessPolicy.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new BadRequestException(
        'AccessPolicy does not belong to Hotel Management extension.',
      );
    }

    return this.createAccessCredentialUseCase.execute({
      ...dto,
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
    });
  }
}
