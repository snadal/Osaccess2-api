import { type LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { RepositoryUtils } from 'src/shared/common/utils';
import { In, type Repository, type SelectQueryBuilder } from 'typeorm';

import {
  LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM,
  type LockSlotRecord,
} from '../entities/lock-slot-record.entity';

export interface ApplyLockSlotRecordRelationsOptions {
  queryBuilder: SelectQueryBuilder<LockSlotRecord>;
  repository: Repository<LockSlotRecord>;
  alias?: string;
  includeRelations?: LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM[];
  /** When set with partial `fields`, ensures FK columns stay selected for deferred loads. */
  fields?: string[];
  /**
   * @deprecated Nested joins break list pagination SQL. Nested graphs are loaded
   * after fetch via {@link hydrateLockSlotRecordNestedChildren}.
   */
  includeNestedChildren?: boolean;
}

/**
 * Registers first-level relations for deferred loading (no JOINs on the list query).
 * Avoids `missing FROM-clause entry for table "lockslotrecord"` from nested joins
 * + partial field selection + getManyAndCount.
 *
 * Also selects FK columns via **databaseName** when `fields` is partial — using
 * property names like `userId` is misparsed by TypeORM as relation `user`.
 */
export function applyLockSlotRecordRelations({
  queryBuilder,
  repository,
  alias = 'lockSlotRecord',
  includeRelations,
  fields,
}: ApplyLockSlotRecordRelationsOptions): void {
  if (!includeRelations?.length) {
    return;
  }

  if (fields?.length) {
    for (const relationName of includeRelations) {
      const relationMeta =
        repository.metadata.findRelationWithPropertyPath(relationName);
      for (const joinColumn of relationMeta?.joinColumns ?? []) {
        queryBuilder.addSelect(`${alias}.${joinColumn.databaseName}`);
      }
    }
  }

  RepositoryUtils.applyRelations({
    queryBuilder,
    repository,
    alias,
    relations: includeRelations,
  });
}

export interface HydrateLockSlotRecordNestedChildrenOptions {
  records: LockSlotRecord[];
  includeRelations?: LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM[];
  includeNestedChildren?: boolean;
  lockSlotRepository: Repository<LockSlot>;
}

/**
 * Loads lockSlot → subSpace → space → floor → building for openings UI labels.
 * Call after {@link RepositoryUtils.getEntitiesByQueryBuilder} (pending relations loaded).
 */
export async function hydrateLockSlotRecordNestedChildren({
  records,
  includeRelations,
  includeNestedChildren,
  lockSlotRepository,
}: HydrateLockSlotRecordNestedChildrenOptions): Promise<void> {
  if (!includeNestedChildren || !records.length) {
    return;
  }

  if (
    !includeRelations?.includes(LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM.LOCK_SLOT)
  ) {
    return;
  }

  const slotIds = [
    ...new Set(
      records
        .map(record => record.lockSlot?.id ?? record.lockSlotId)
        .filter(
          (id): id is number =>
            id !== null && id !== undefined && Number.isFinite(id),
        ),
    ),
  ];

  if (slotIds.length === 0) {
    return;
  }

  const slots = await lockSlotRepository.find({
    where: { id: In(slotIds) },
    relations: {
      subSpace: {
        space: {
          floor: {
            building: true,
          },
        },
      },
    },
  });

  const slotsById = new Map(slots.map(slot => [slot.id, slot]));

  for (const record of records) {
    const slotId = record.lockSlot?.id ?? record.lockSlotId;
    if (slotId === null || slotId === undefined) {
      continue;
    }
    const hydrated = slotsById.get(slotId);
    if (hydrated) {
      record.lockSlot = hydrated;
    }
  }
}
