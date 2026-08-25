import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { GetLockSlotUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/get-lock-slot/get-lock-slot.use-case';
import { OMNILOCK_ERROR_CODES } from 'src/modules/integrations/omnilock/constants/omnilock-error-codes.constant';
import { OmnilockGetLockDetailUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-get-lock-detail/omnilock-get-lock-detail.use-case';
import { OmnilockRenameLockUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-rename-lock/omnilock-rename-lock.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { PushLockSlotNameToOmnilockDto } from './push-lock-slot-name-to-omnilock.dto';

/** Omnilock: lock/key not linked to current user (stale externalId, migration, other account). */
const OMNILOCK_SKIP_ON_LOCK_ACCESS_ERRCODES = new Set([
  20001, // not lock user
  20002, // not lock admin
  20003, // invalid key / correspondence
  20004, // key does not exist
  20009, // invalid lock id
]);

export type PushLockSlotNameToOmnilockResult =
  | 'synced'
  | 'unchanged'
  | 'skipped';

export interface PushLockSlotNameToOmnilockData {
  lockSlotId: number;
  result: PushLockSlotNameToOmnilockResult;
}

@Injectable({ scope: Scope.REQUEST })
export class PushLockSlotNameToOmnilockUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getLockSlotUseCase: GetLockSlotUseCase,
    private readonly omnilockGetLockDetailUseCase: OmnilockGetLockDetailUseCase,
    private readonly omnilockRenameLockUseCase: OmnilockRenameLockUseCase,
  ) {}

  async execute(
    pushLockSlotNameToOmnilockDto: PushLockSlotNameToOmnilockDto,
  ): Promise<{ data: PushLockSlotNameToOmnilockData }> {
    const { id } = pushLockSlotNameToOmnilockDto;

    if (!id) {
      throw new BadRequestException(
        'Lock slot id must be provided to push name to Omnilock.',
      );
    }

    let lockSlot: LockSlot;
    try {
      const response = await this.getLockSlotUseCase.execute({
        id,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      });
      lockSlot = response.data;
    } catch (error) {
      this.logger.warn(
        'POST /lock-slots/:id/push-name-to-omnilock',
        error.message,
      );
      throw new NotFoundException('Lock slot not found.');
    }

    if (!lockSlot.lock?.externalId) {
      throw new BadRequestException(
        'Lock slot does not have an associated lock with externalId. Cannot push name to Omnilock.',
      );
    }

    const result = await this.pushLockSlotName(lockSlot);

    return {
      data: {
        lockSlotId: id,
        result,
      },
    };
  }

  private async pushLockSlotName(
    lockSlot: LockSlot,
  ): Promise<PushLockSlotNameToOmnilockResult> {
    const lock = lockSlot.lock;
    if (!lock) {
      return 'skipped';
    }

    const omnilockLockId = this.resolveOmnilockLockId(lock);
    if (omnilockLockId === null) {
      return 'skipped';
    }

    try {
      const lockSlotName = lockSlot.name;
      const lockDetailResponse =
        await this.omnilockGetLockDetailUseCase.execute({
          ID: omnilockLockId,
        });

      const currentAlias = lockDetailResponse.data.lockAlias;
      let omnilockChanged = false;

      if (currentAlias !== lockSlotName) {
        await this.omnilockRenameLockUseCase.execute({
          ID: omnilockLockId,
          name: lockSlotName,
        });
        omnilockChanged = true;
      }

      const dbChanged = await this.updateLockAliasIfNeeded(lock, lockSlotName);

      if (omnilockChanged || dbChanged) {
        return 'synced';
      }

      return 'unchanged';
    } catch (error) {
      if (this.isOmnilockLockNotAccessibleError(error)) {
        this.logger.warn(
          'PushLockSlotNameToOmnilockUseCase',
          `Skipping lock slot ${lockSlot.id}: Omnilock lock ${omnilockLockId} is not accessible for this account (${this.resolveErrorMessage(error)}).`,
        );
        return 'skipped';
      }
      throw error;
    }
  }

  /**
   * Omnilock 20003 (and related): externalId exists in OS Access but lock/key
   * does not belong to the current Omnilock user — treat as skipped, not failed.
   */
  private isOmnilockLockNotAccessibleError(error: unknown): boolean {
    if (!(error instanceof BadRequestException)) {
      return false;
    }

    const message = this.resolveErrorMessage(error).toLowerCase();

    for (const errcode of OMNILOCK_SKIP_ON_LOCK_ACCESS_ERRCODES) {
      const mapped = OMNILOCK_ERROR_CODES[String(errcode)];
      if (!mapped) {
        continue;
      }
      if (
        (mapped.i18n && message.includes(mapped.i18n.toLowerCase())) ||
        (mapped.errmsg &&
          message.includes(mapped.errmsg.replace(/;$/u, '').toLowerCase()))
      ) {
        return true;
      }
    }

    return false;
  }

  private resolveErrorMessage(error: unknown): string {
    if (error instanceof BadRequestException) {
      const response = error.getResponse();
      if (typeof response === 'string') {
        return response;
      }
      if (response && typeof response === 'object' && 'message' in response) {
        const { message } = response as { message?: string | string[] };
        if (Array.isArray(message)) {
          return message.join('; ');
        }
        if (typeof message === 'string') {
          return message;
        }
      }
      return error.message;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return String(error);
  }

  private resolveOmnilockLockId(lock: Lock): number | null {
    if (!lock.externalId) {
      return null;
    }

    const omnilockLockId = Number(lock.externalId);
    if (Number.isNaN(omnilockLockId)) {
      this.logger.warn(
        'PushLockSlotNameToOmnilockUseCase',
        `Skipping lock slot name push for lock ${lock.id}: invalid externalId "${lock.externalId}".`,
      );
      return null;
    }

    return omnilockLockId;
  }

  private async updateLockAliasIfNeeded(
    lock: Lock,
    lockSlotName: string,
  ): Promise<boolean> {
    if (lock.alias === lockSlotName) {
      return false;
    }

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    await RepositoryUtils.update({
      repository: lockRepository,
      criteria: lock.id,
      partialEntity: { alias: lockSlotName },
      operation: 'updating lock alias',
      logger: this.logger,
    });

    return true;
  }
}
