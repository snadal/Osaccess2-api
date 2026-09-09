import {
  Injectable,
  Scope,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { ListAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/list-access-policy/list-access-policy.use-case';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { AssembleUserActiveMobileKeysService } from 'src/modules/extensions/upkey/shared/assemble-user-active-mobile-keys.service';
import { UpkeyUserWithAccess } from 'src/modules/extensions/upkey/shared/upkey-user-with-access.types';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import { UpkeyGetStaffUserMeDto } from './upkey-get-staff-user-me.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyGetStaffUserMeUseCase {
  constructor(
    private readonly getUserUseCase: GetUserUseCase,
    private readonly listAccessPolicyUseCase: ListAccessPolicyUseCase,
    private readonly assembleUserActiveMobileKeysService: AssembleUserActiveMobileKeysService,
  ) {}

  async execute(
    dto: UpkeyGetStaffUserMeDto,
  ): Promise<CommonSingleResponseDto<UpkeyUserWithAccess>> {
    if (!dto.userId) {
      throw new UnauthorizedException(
        'User authentication is required (Authorization: Bearer or x-api-key header)',
      );
    }

    const { data: user } = await this.getUserUseCase.execute({
      id: dto.userId,
    });

    if (user.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF) {
      throw new UnprocessableEntityException(
        'User does not belong to Staff extension.',
      );
    }

    const policiesResponse = await this.listAccessPolicyUseCase.execute({
      ownerIds: [user.id],
      extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF],
      includeDeleted: false,
      include: [ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS],
      page: 1,
      limit: 100,
    });

    const credentials = collectPolicyCredentials(policiesResponse.data ?? []);

    const assembled = await this.assembleUserActiveMobileKeysService.assemble({
      user,
      credentials,
    });

    return { data: assembled };
  }
}

function collectPolicyCredentials(
  policies: AccessPolicy[],
): AccessCredential[] {
  return policies.flatMap(policy => policy.accessCredentials ?? []);
}
