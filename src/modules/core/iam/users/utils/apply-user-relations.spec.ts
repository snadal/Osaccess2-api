import { USER_ENTITY_INCLUDE_ENUM } from '../entities/user.entity';
import { applyUserRelations, USER_QUERY_ALIAS } from './apply-user-relations';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyRelations: jest.fn(),
  },
}));

import { RepositoryUtils } from 'src/shared/common/utils';

function makeQueryBuilder() {
  return {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
  };
}

function makeRepository() {
  return {
    metadata: {
      relations: [
        { propertyName: USER_ENTITY_INCLUDE_ENUM.ROLE },
        { propertyName: USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES },
      ],
    },
  };
}

describe('applyUserRelations', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does nothing when includeRelations is empty', () => {
    const queryBuilder = makeQueryBuilder();
    const repository = makeRepository();

    applyUserRelations({
      queryBuilder: queryBuilder as any,
      repository: repository as any,
      includeRelations: [],
    });

    expect(RepositoryUtils.applyRelations).not.toHaveBeenCalled();
    expect(queryBuilder.leftJoinAndSelect).not.toHaveBeenCalled();
  });

  it('uses appUser alias for ownedAccessPolicies join', () => {
    const queryBuilder = makeQueryBuilder();
    const repository = makeRepository();

    applyUserRelations({
      queryBuilder: queryBuilder as any,
      repository: repository as any,
      alias: USER_QUERY_ALIAS,
      includeRelations: [USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES],
    });

    expect(queryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'appUser.ownedAccessPolicies',
      'ownedAccessPolicies',
    );
    expect(RepositoryUtils.applyRelations).not.toHaveBeenCalled();
  });

  it('delegates standard relations to RepositoryUtils.applyRelations', () => {
    const queryBuilder = makeQueryBuilder();
    const repository = makeRepository();

    applyUserRelations({
      queryBuilder: queryBuilder as any,
      repository: repository as any,
      alias: USER_QUERY_ALIAS,
      includeRelations: [USER_ENTITY_INCLUDE_ENUM.ROLE],
    });

    expect(RepositoryUtils.applyRelations).toHaveBeenCalledWith({
      queryBuilder,
      repository,
      alias: USER_QUERY_ALIAS,
      relations: [USER_ENTITY_INCLUDE_ENUM.ROLE],
    });
    expect(queryBuilder.leftJoinAndSelect).not.toHaveBeenCalled();
  });

  it('loads ownedAccessPolicies and standard relations together', () => {
    const queryBuilder = makeQueryBuilder();
    const repository = makeRepository();

    applyUserRelations({
      queryBuilder: queryBuilder as any,
      repository: repository as any,
      alias: USER_QUERY_ALIAS,
      includeRelations: [
        USER_ENTITY_INCLUDE_ENUM.ROLE,
        USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES,
      ],
    });

    expect(RepositoryUtils.applyRelations).toHaveBeenCalledWith({
      queryBuilder,
      repository,
      alias: USER_QUERY_ALIAS,
      relations: [USER_ENTITY_INCLUDE_ENUM.ROLE],
    });
    expect(queryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'appUser.ownedAccessPolicies',
      'ownedAccessPolicies',
    );
  });
});
