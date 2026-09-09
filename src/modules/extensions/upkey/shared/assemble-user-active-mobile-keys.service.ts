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
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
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
   * `ListAccessKeys` includes `lockSlot` but not nested `lock`.
   * `lockSlot.lockId` is a TypeORM `@RelationId` and is not populated on deferred relation load,
   * so locks are resolved from lock-slot ids (`lockSlot.id` / `lockSlotId`).
   * `Lock.data` is select:false (master Omnilock lockData) and must be added explicitly.
   */
  private async attachLocksWithMasterData(keys: AccessKey[]): Promise<void> {
    const lockSlotIds = [
      ...new Set(
        keys
          .map(key => key.lockSlot?.id ?? key.lockSlotId)
          .filter((id): id is number => id !== null && id !== undefined),
      ),
    ];

    if (lockSlotIds.length === 0) {
      return;
    }

    const lockSlotRepository =
      await this.repositoryService.getRepository(LockSlot);
    const lockRepository = await this.repositoryService.getRepository(Lock);

    const queryBuilder = lockSlotRepository.createQueryBuilder('lockSlot');
    queryBuilder
      .where('lockSlot.id IN (:...lockSlotIds)', { lockSlotIds })
      .leftJoinAndSelect('lockSlot.lock', 'lock');

    RepositoryUtils.applySensitiveFields({
      queryBuilder,
      repository: lockRepository,
      alias: 'lock',
      sensitiveFields: ['data'],
    });

    const lockSlots = await queryBuilder.getMany();
    const lockSlotById = new Map(lockSlots.map(slot => [slot.id, slot]));

    for (const key of keys) {
      const lockSlotId = key.lockSlot?.id ?? key.lockSlotId;
      if (lockSlotId === null || lockSlotId === undefined) {
        continue;
      }
      const loadedLockSlot = lockSlotById.get(lockSlotId);
      if (!loadedLockSlot) {
        continue;
      }
      if (key.lockSlot) {
        key.lockSlot.lockId = loadedLockSlot.lockId ?? loadedLockSlot.lock?.id;
        key.lockSlot.lock = loadedLockSlot.lock ?? null;
      } else {
        key.lockSlot = loadedLockSlot;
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
