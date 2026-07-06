import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffGetAccessPolicyDto } from './staff-get-access-policy.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffGetAccessPolicyUseCase {
  constructor(
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
  ) {}

  async execute(
    dto: StaffGetAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    const response = await this.getAccessPolicyUseCase.execute(dto);
    const extension = await this.resolveAccessPolicyExtension(
      dto,
      response.data.extension,
    );

    if (extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'AccessPolicy does not belong to Staff extension.',
      );
    }

    return response;
  }

  private async resolveAccessPolicyExtension(
    dto: StaffGetAccessPolicyDto,
    extensionFromResponse: SETTINGS_ENTITY_EXTENSION_LIST_ENUM | undefined,
  ): Promise<SETTINGS_ENTITY_EXTENSION_LIST_ENUM | undefined> {
    if (extensionFromResponse !== null && extensionFromResponse !== undefined) {
      return extensionFromResponse;
    }

    const { data } = await this.getAccessPolicyUseCase.execute({
      id: dto.id,
      code: dto.code,
      includeDeleted: dto.includeDeleted,
    });

    return data.extension;
  }
}
