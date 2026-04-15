import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { UpdateAccessCredentialDto } from 'src/modules/core/access/access-credentials/use-cases/update-access-credential/update-access-credential.dto';
import { UpdateAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/update-access-credential/update-access-credential.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementUpdateAccessCredentialDto } from './hotel-management-update-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementUpdateAccessCredentialUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly updateAccessCredentialUseCase: UpdateAccessCredentialUseCase,
  ) {}

  async execute(
    dto: HotelManagementUpdateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('AccessCredential id is required');
    }

    const accessCredentialResponse =
      await this.getAccessCredentialUseCase.execute({ id });
    const accessCredential = accessCredentialResponse.data;

    if (
      accessCredential.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessCredential does not belong to Hotel Management extension.',
      );
    }

    const { extension, ...rest } = dto as any;

    return this.updateAccessCredentialUseCase.execute(
      rest as UpdateAccessCredentialDto,
    );
  }
}
