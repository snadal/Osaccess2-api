import { Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ReconcileLockSlotLockRelationDto } from './reconcile-lock-slot-lock-relation.dto';

/**
 * Clears stale LockSlot → Lock FKs when the linked lock is missing,
 * soft-deleted, or has no Omnilock externalId (not initialized remotely).
 *
 * Uses the DB join column `lock_id` (not in-memory RelationId) so cleanup
 * works even when list/get omit relation fields.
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

    const clearedSlotIds = await this.clearStaleLockRelations();

    if (clearedSlotIds.size === 0) {
      return lockSlots;
    }

    for (const slot of lockSlots) {
      if (clearedSlotIds.has(slot.id)) {
        slot.lockId = null;
        slot.lock = null;
      }
    }

    return lockSlots;
  }

  /**
   * Tenant-wide: nulls lock_slot.lock_id when the pointed lock is missing,
   * inactive, or has no externalId. Returns cleared lock_slot ids.
   */
  private async clearStaleLockRelations(): Promise<Set<number>> {
    const lockSlotRepository: Repository<LockSlot> =
      await this.repositoryService.getRepository(LockSlot);

    const staleRows: Array<{ id: string | number }> = await lockSlotRepository
      .createQueryBuilder('ls')
      .leftJoin(Lock, 'lock', 'lock.id = ls.lock_id')
      .select('ls.id', 'id')
      .where('ls.lock_id IS NOT NULL')
      .andWhere(
        '(lock.id IS NULL OR lock.is_active = false OR lock.external_id IS NULL OR TRIM(lock.external_id) = :empty)',
        { empty: '' },
      )
      .getRawMany();

    const staleSlotIds = [
      ...new Set(
        staleRows
          .map(row => Number(row.id))
          .filter(id => Number.isFinite(id) && id > 0),
      ),
    ];

    if (staleSlotIds.length === 0) {
      return new Set();
    }

    this.logger.warn(
      'ReconcileLockSlotLockRelationUseCase',
      `Clearing stale lock_id on LockSlot ids: ${staleSlotIds.join(', ')}.`,
    );

    // Direct FK update — RelationId is virtual and relation().set(null) is unreliable here
    await lockSlotRepository.query(
      `UPDATE lock_slot SET lock_id = NULL WHERE id = ANY($1::int[])`,
      [staleSlotIds],
    );

    return new Set(staleSlotIds);
  }
}
