import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { CreateAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/create-access-key/create-access-key.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementCreateAccessKeyDto } from './hotel-management-create-access-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementCreateAccessKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createAccessKeyUseCase: CreateAccessKeyUseCase,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  async execute(
    dto: HotelManagementCreateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { accessCredentialId } = dto;
    if (!accessCredentialId) {
      throw new BadRequestException('access-credentialId is required');
    }

    const accessCredentialResponse =
      await this.getAccessCredentialUseCase.execute({
        id: accessCredentialId,
      });
    const accessCredential = accessCredentialResponse.data;

    if (
      accessCredential.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new BadRequestException(
        'AccessCredential does not belong to Hotel Management extension.',
      );
    }

    return this.createAccessKeyUseCase.execute(dto);
  }
}
