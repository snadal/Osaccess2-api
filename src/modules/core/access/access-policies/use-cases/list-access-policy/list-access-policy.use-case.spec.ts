import { Brackets } from 'typeorm';

import { ListAccessPolicyUseCase } from './list-access-policy.use-case';

/**
 * Unit tests for ListAccessPolicyUseCase.
 *
 * Business rules:
 *  1. Defaults: page=1, limit=10, sort=UPDATED_AT, order=ASC
 *  2. Filters: ids, ownerIds, extensions
 *  3. Calls RepositoryUtils helpers and buildListResponse
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyManyToOneIdFilter: jest.fn(),
    applyRelations: jest.fn(),
    applySorting: jest.fn(),
    applyPagination: jest.fn(),
    getEntitiesByQueryBuilder: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn().mockReturnValue({ data: [], meta: {} }),
}));

import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeQueryBuilder() {
  return {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
  };
}

function makeRepository() {
  const qb = makeQueryBuilder();
  return {
    createQueryBuilder: jest.fn().mockReturnValue(qb),
    metadata: { columns: [], relations: [] },
    _qb: qb,
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return {
    getRepository: jest.fn().mockResolvedValue(repo),
    _repo: repo,
  };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new ListAccessPolicyUseCase(repoService as any, mockLogger);
}

function makePolicy(overrides: Partial<any> = {}): any {
  return { id: 1, code: 'POL-001', isActive: true, ...overrides };
}

// ── defaults ──────────────────────────────────────────────────────────────────

describe('ListAccessPolicyUseCase — defaults', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses UPDATED_AT sort and ASC order by default', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase();
    await useCase.execute({});
    const callArgs = (buildListResponse as jest.Mock).mock.calls[0][0];
    expect(callArgs.sort).toBe('updatedAt');
    expect(callArgs.order).toBe('ASC');
  });

  it('uses page=1 and limit=10 by default', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase();
    await useCase.execute({});
    const callArgs = (buildListResponse as jest.Mock).mock.calls[0][0];
    expect(callArgs.page).toBe(1);
    expect(callArgs.limit).toBe(10);
  });
});

// ── filters ───────────────────────────────────────────────────────────────────

describe('ListAccessPolicyUseCase — filters', () => {
  beforeEach(() => jest.clearAllMocks());

  it('applies ids filter when provided', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [makePolicy()],
      1,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ ids: [1, 2] });
    expect(qb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('id IN'),
      expect.objectContaining({ ids: [1, 2] }),
    );
  });

  it('applies extensions filter when provided', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ extensions: ['HOTEL'] as any });
    expect(qb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('extension IN'),
      expect.objectContaining({ extensions: ['HOTEL'] }),
    );
  });

  it('applies ownerIds filter when provided', async () => {
    const repoService = makeRepositoryService();
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [makePolicy({ ownerId: 2 })],
      1,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ ownerIds: [2, 5] });
    expect(RepositoryUtils.applyManyToOneIdFilter).toHaveBeenCalledWith(
      expect.objectContaining({
        alias: 'accessPolicy',
        relation: 'owner',
        ids: [2, 5],
      }),
    );
  });

  it('does NOT apply ownerIds filter when ownerIds is empty', async () => {
    const repoService = makeRepositoryService();
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ ownerIds: [] });
    expect(RepositoryUtils.applyManyToOneIdFilter).not.toHaveBeenCalled();
  });

  it('does NOT apply ids filter when ids is empty', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ ids: [] });
    const calls = qb.andWhere.mock.calls;
    const hasIds = calls.some(([q]: [string]) => q.includes('id IN'));
    expect(hasIds).toBe(false);
  });

  it('applies openReservationsOnly filter when provided', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ openReservationsOnly: true });
    expect(qb.andWhere).toHaveBeenCalledWith(
      'accessPolicy.isActive = :openIsActive',
      { openIsActive: true },
    );
    expect(qb.andWhere).toHaveBeenCalledWith('accessPolicy.checkOutAt IS NULL');
    expect(qb.andWhere).toHaveBeenCalledWith(
      '(accessPolicy.validTo IS NULL OR accessPolicy.validTo >= :openNow)',
      expect.objectContaining({ openNow: expect.any(Date) }),
    );
  });

  it('searches by reservation code, guest email, and room code', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);

    await useCase.execute({ search: '101' });

    expect(qb.leftJoin).toHaveBeenCalledWith(
      'accessPolicy.owner',
      'searchOwner',
    );
    expect(qb.leftJoin).toHaveBeenCalledWith(
      'accessPolicy.spaces',
      'searchSpace',
    );
    expect(qb.andWhere).toHaveBeenCalledWith(expect.any(Brackets));
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('ListAccessPolicyUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls buildListResponse with correct data and total', async () => {
    const policies = [makePolicy({ id: 1 }), makePolicy({ id: 2 })];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      policies,
      2,
    ]);
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({ data: policies, total: 2 }),
    );
  });

  it('returns the result from buildListResponse', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const expected = { data: [], meta: { total: 0 } };
    (buildListResponse as jest.Mock).mockReturnValue(expected);
    const useCase = makeUseCase();
    const result = await useCase.execute({});
    expect(result).toBe(expected);
  });
});
