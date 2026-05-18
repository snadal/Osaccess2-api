import { RepositoryUtils } from 'src/shared/common/utils';
import { type Repository, type SelectQueryBuilder } from 'typeorm';

import {
  LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM,
  type LockSlotRecord,
} from '../entities/lock-slot-record.entity';

export interface ApplyLockSlotRecordRelationsOptions {
  queryBuilder: SelectQueryBuilder<LockSlotRecord>;
  repository: Repository<LockSlotRecord>;
  alias?: string;
  includeRelations?: LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM[];
  includeNestedChildren?: boolean;
}

/** Shared relation loading for list and get lock-slot-record queries. */
export function applyLockSlotRecordRelations({
  queryBuilder,
  repository,
  alias = 'lockSlotRecord',
  includeRelations,
  includeNestedChildren,
}: ApplyLockSlotRecordRelationsOptions): void {
  if (!includeRelations?.length) {
    return;
  }

  if (includeNestedChildren) {
    if (
      includeRelations.includes(LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM.ACCESS_KEY)
    ) {
      queryBuilder.leftJoin(`${alias}.key`, 'accessKey');
      queryBuilder.addSelect(['accessKey.id']);

      queryBuilder.leftJoin('accessKey.accessCredential', 'accessCredential');
      queryBuilder.addSelect(['accessCredential.id']);

      queryBuilder.leftJoin('accessCredential.accessPolicy', 'accessPolicy');
      queryBuilder.addSelect(['accessPolicy.id']);

      queryBuilder.leftJoin('accessPolicy.owner', 'owner');
      queryBuilder.addSelect(['owner.id', 'owner.name', 'owner.email']);
    }

    if (
      includeRelations.includes(LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM.LOCK_SLOT)
    ) {
      queryBuilder.leftJoin(`${alias}.lockSlot`, 'lockSlot');
      queryBuilder.addSelect(['lockSlot.id', 'lockSlot.name']);

      queryBuilder.leftJoin('lockSlot.subSpace', 'subSpace');
      queryBuilder.addSelect(['subSpace.id']);

      queryBuilder.leftJoin('subSpace.space', 'space');
      queryBuilder.addSelect([
        'space.id',
        'space.type',
        'space.code',
        'space.name',
        'space.description',
      ]);

      queryBuilder.leftJoin('space.floor', 'floor');
      queryBuilder.addSelect(['floor.id', 'floor.name']);

      queryBuilder.leftJoin('floor.building', 'building');
      queryBuilder.addSelect(['building.id', 'building.name']);
    }

    if (includeRelations.includes(LOCK_SLOT_RECORD_ENTITY_INCLUDE_ENUM.USER)) {
      // `user` is a reserved SQL keyword in PostgreSQL — never use it as join alias.
      queryBuilder.leftJoinAndSelect(`${alias}.user`, 'recordUser');
    }

    return;
  }

  RepositoryUtils.applyRelations({
    queryBuilder,
    repository,
    alias,
    relations: includeRelations,
  });
}
