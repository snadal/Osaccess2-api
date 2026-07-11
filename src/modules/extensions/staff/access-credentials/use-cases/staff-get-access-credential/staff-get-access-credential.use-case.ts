import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffGetAccessCredentialDto } from './staff-get-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffGetAccessCredentialUseCase {
  constructor(
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  async execute(
    dto: StaffGetAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const response = await this.getAccessCredentialUseCase.execute(dto);
    const extension = await this.resolveAccessCredentialExtension(
      dto,
      response.data.extension,
    );

    if (extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'AccessCredential does not belong to Staff extension.',
      );
    }

    return response;
  }

  private async resolveAccessCredentialExtension(
    dto: StaffGetAccessCredentialDto,
    extensionFromResponse: SETTINGS_ENTITY_EXTENSION_LIST_ENUM | undefined,
  ): Promise<SETTINGS_ENTITY_EXTENSION_LIST_ENUM | undefined> {
    if (extensionFromResponse !== null && extensionFromResponse !== undefined) {
      return extensionFromResponse;
    }

    const { data } = await this.getAccessCredentialUseCase.execute({
      id: dto.id,
      includeDeleted: dto.includeDeleted,
    });

    return data.extension;
  }
}
