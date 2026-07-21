import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { CreateMigrationAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/migration-access-credential/create-migration-access-credential.use-case';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelCreateMigrationAccessCredentialDto } from './hotel-create-migration-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelCreateMigrationAccessCredentialUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createMigrationAccessCredentialUseCase: CreateMigrationAccessCredentialUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
  ) {}

  async execute(
    dto: HotelCreateMigrationAccessCredentialDto,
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

    if (accessPolicy.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL) {
      throw new BadRequestException(
        'AccessPolicy does not belong to Hotel extension.',
      );
    }

    return this.createMigrationAccessCredentialUseCase.execute({
      ...dto,
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    });
  }
}
