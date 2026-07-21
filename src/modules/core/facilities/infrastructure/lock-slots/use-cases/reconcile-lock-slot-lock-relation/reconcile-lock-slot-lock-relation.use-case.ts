import { Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { In, Repository } from 'typeorm';

import { ReconcileLockSlotLockRelationDto } from './reconcile-lock-slot-lock-relation.dto';

/**
 * Clears stale LockSlot → Lock FKs when the linked lock is missing,
 * soft-deleted, or has no Omnilock externalId (not initialized remotely).
 */
@Injectable({ scope: Scope.REQUEST })
export class ReconcileLockSlotLockRelationUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    reconcileLockSlotLockRelationDto: ReconcileLockSlotLockRelationDto,
  ): Promise<LockSlot[]> {
    const { lockSlots } = reconcileLockSlotLockRelationDto;

    if (!lockSlots?.length) {
      return lockSlots ?? [];
    }

    const lockIds = [
      ...new Set(
        lockSlots
          .map(slot => slot.lockId ?? slot.lock?.id)
          .filter((id): id is number => typeof id === 'number'),
      ),
    ];

    if (lockIds.length === 0) {
      return lockSlots;
    }

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    const locks = await lockRepository.find({
      where: { id: In(lockIds) },
    });
    const locksById = new Map(locks.map(lock => [lock.id, lock]));

    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    for (const slot of lockSlots) {
      const linkedLockId = slot.lockId ?? slot.lock?.id;
      if (typeof linkedLockId !== 'number') {
        continue;
      }

      const lock = locksById.get(linkedLockId);
      const shouldUnlink =
        !lock || lock.isActive === false || !lock.externalId?.toString().trim();

      if (!shouldUnlink) {
        continue;
      }

      const reason = !lock
        ? 'lock missing'
        : lock.isActive === false
          ? 'lock soft-deleted'
          : 'lock has no externalId';

      this.logger.warn(
        'ReconcileLockSlotLockRelationUseCase',
        `Unlinking LockSlot ${slot.id} from Lock ${linkedLockId} (${reason}).`,
      );

      await lockSlotRepository
        .createQueryBuilder()
        .relation(LockSlot, 'lock')
        .of(slot.id)
        .set(null);

      slot.lockId = null;
      slot.lock = null;
    }

    return lockSlots;
  }
}
