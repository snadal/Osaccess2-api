import { ConflictException } from '@nestjs/common';
import { type Repository } from 'typeorm';

import { type Tenant } from '../entities/tenant.entity';

/** Active row predicate used across tenant use-cases (singleton per tenant DB). */
export function applyActiveTenantFilter(
  queryBuilder: ReturnType<Repository<Tenant>['createQueryBuilder']>,
  alias = 'tenant',
): void {
  queryBuilder
    .andWhere(`${alias}.isActive = :tenantIsActive`, { tenantIsActive: true })
    .andWhere(`${alias}.deletedAt IS NULL`);
}

export async function findActiveTenant(
  repository: Repository<Tenant>,
): Promise<Tenant | null> {
  const queryBuilder = repository.createQueryBuilder('tenant');
  applyActiveTenantFilter(queryBuilder);
  queryBuilder.orderBy('tenant.id', 'ASC').take(1);

  return queryBuilder.getOne();
}

export async function assertNoActiveTenantExist(
  repository: Repository<Tenant>,
): Promise<void> {
  const existing = await findActiveTenant(repository);
  if (existing) {
    throw new ConflictException(
      'Tenant already exists for this database. Use PUT /v1/tenant/:id to update the singleton record.',
    );
  }
}
