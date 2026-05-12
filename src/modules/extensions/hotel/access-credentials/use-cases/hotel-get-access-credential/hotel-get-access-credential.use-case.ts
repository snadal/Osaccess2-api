import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelGetAccessCredentialDto } from './hotel-get-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelGetAccessCredentialUseCase {
  constructor(
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  async execute(
    dto: HotelGetAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const response = await this.getAccessCredentialUseCase.execute(dto);
    const accessCredential = response.data;

    if (
      accessCredential.extension !==
      SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL
    ) {
      throw new UnprocessableEntityException(
        'AccessCredential does not belong to Hotel extension.',
      );
    }

    return response;
  }
}
