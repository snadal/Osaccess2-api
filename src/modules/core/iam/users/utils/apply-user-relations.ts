import { RepositoryUtils } from 'src/shared/common/utils';
import { type Repository, type SelectQueryBuilder } from 'typeorm';

import { type User, USER_ENTITY_INCLUDE_ENUM } from '../entities/user.entity';

/** Safe alias for User queries — `user` is a reserved SQL keyword in PostgreSQL. */
export const USER_QUERY_ALIAS = 'appUser';

export interface ApplyUserRelationsOptions {
  queryBuilder: SelectQueryBuilder<User>;
  repository: Repository<User>;
  alias?: string;
  includeRelations?: USER_ENTITY_INCLUDE_ENUM[];
}

/** Shared relation loading for list and get user queries. */
export function applyUserRelations({
  queryBuilder,
  repository,
  alias = USER_QUERY_ALIAS,
  includeRelations,
}: ApplyUserRelationsOptions): void {
  if (!includeRelations?.length) {
    return;
  }

  const standardRelations = includeRelations.filter(
    relation => relation !== USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES,
  );

  if (standardRelations.length > 0) {
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository,
      alias,
      relations: standardRelations,
    });
  }

  if (
    includeRelations.includes(USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES)
  ) {
    queryBuilder.leftJoinAndSelect(
      `${alias}.ownedAccessPolicies`,
      'ownedAccessPolicies',
    );
  }
}
