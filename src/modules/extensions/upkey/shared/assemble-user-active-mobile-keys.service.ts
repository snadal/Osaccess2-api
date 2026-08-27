import { Injectable, Scope } from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import {
  ACCESS_KEY_ENTITY_INCLUDE_ENUM,
  AccessKey,
} from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { ListAccessKeysUseCase } from 'src/modules/core/access/access-keys/use-cases/list-access-keys/list-access-keys.use-case';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';

import { UpkeyUserWithAccess } from './upkey-user-with-access.types';

const ACTIVE_MOBILE_KEYS_PAGE_SIZE = 500;

@Injectable({ scope: Scope.REQUEST })
export class AssembleUserActiveMobileKeysService {
  constructor(
    private readonly listAccessKeysUseCase: ListAccessKeysUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async assemble(params: {
    user: User;
    credentials?: AccessCredential[];
  }): Promise<UpkeyUserWithAccess> {
    const accessCredentialIds = collectActiveMobileCredentialIds(
      params.credentials,
    );

    if (accessCredentialIds.length === 0) {
      return { user: params.user, keys: [] };
    }

    const keysResponse = await this.listAccessKeysUseCase.execute({
      accessCredentialIds,
      types: [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY],
      includeDeleted: false,
      includeRelations: [ACCESS_KEY_ENTITY_INCLUDE_ENUM.LOCK_SLOT],
      page: 1,
      limit: ACTIVE_MOBILE_KEYS_PAGE_SIZE,
    });

    const keys = (keysResponse.data ?? []).filter(isActiveMobileKey);
    await this.attachLocksWithMasterData(keys);

    return { user: params.user, keys };
  }

  /**
   * `ListAccessKeys` includes `lockSlot` (name) but not nested `lock`.
   * `Lock.data` is select:false (master Omnilock lockData) and must be added explicitly.
   */
  private async attachLocksWithMasterData(keys: AccessKey[]): Promise<void> {
    const lockIds = [
      ...new Set(
        keys
          .map(key => key.lockSlot?.lockId ?? key.lockSlot?.lock?.id)
          .filter((id): id is number => id !== null && id !== undefined),
      ),
    ];

    if (lockIds.length === 0) {
      return;
    }

    const lockRepository = await this.repositoryService.getRepository(Lock);
    const queryBuilder = lockRepository.createQueryBuilder('Lock');
    queryBuilder.where('Lock.id IN (:...lockIds)', { lockIds });
    RepositoryUtils.applySensitiveFields({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
      sensitiveFields: ['data'],
    });

    const locks = await queryBuilder.getMany();
    const lockById = new Map(locks.map(lock => [lock.id, lock]));

    for (const key of keys) {
      const lockSlot = key.lockSlot;
      if (!lockSlot) {
        continue;
      }
      const lockId = lockSlot.lockId ?? lockSlot.lock?.id;
      if (lockId === null || lockId === undefined) {
        continue;
      }
      const lock = lockById.get(lockId);
      if (lock) {
        lockSlot.lock = lock;
      }
    }
  }
}

export function collectActiveMobileCredentialIds(
  credentials?: AccessCredential[],
): number[] {
  return (credentials ?? [])
    .filter(
      credential =>
        credential?.id !== null &&
        credential?.id !== undefined &&
        credential.type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY &&
        credential.isActive !== false,
    )
    .map(credential => credential.id);
}

export function isActiveMobileKey(key: AccessKey): boolean {
  return (
    key?.type === ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY &&
    key.isActive !== false &&
    key.isInvalidated !== true
  );
}
