import { ConflictException } from '@nestjs/common';
import { type Repository } from 'typeorm';

import { type Settings } from '../entities/settings.entity';

/** Active row predicate used across settings use-cases (singleton per tenant DB). */
export function applyActiveSettingsFilter(
  queryBuilder: ReturnType<Repository<Settings>['createQueryBuilder']>,
  alias = 'settings',
): void {
  queryBuilder
    .andWhere(`${alias}.isActive = :settingsIsActive`, {
      settingsIsActive: true,
    })
    .andWhere(`${alias}.deletedAt IS NULL`);
}

export async function findActiveSettings(
  repository: Repository<Settings>,
): Promise<Settings | null> {
  const queryBuilder = repository.createQueryBuilder('settings');
  applyActiveSettingsFilter(queryBuilder);
  queryBuilder.orderBy('settings.id', 'ASC').take(1);

  return queryBuilder.getOne();
}

export async function assertNoActiveSettingsExist(
  repository: Repository<Settings>,
): Promise<void> {
  const existing = await findActiveSettings(repository);
  if (existing) {
    throw new ConflictException(
      'Settings already exist for this tenant. Use PUT /v1/settings/:id to update the singleton record.',
    );
  }
}
