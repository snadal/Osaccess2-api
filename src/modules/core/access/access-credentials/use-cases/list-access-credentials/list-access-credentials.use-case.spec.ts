import { ListAccessCredentialsUseCase } from './list-access-credentials.use-case';

/**
 * Unit tests for ListAccessCredentialsUseCase.
 *
 * Business rules:
 *  1. Defaults: page=1, limit=10, sort=UPDATED_AT, order=ASC
 *  2. Filters: ids, types, extensions
 *  3. Calls RepositoryUtils helpers and buildListResponse
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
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
  return new ListAccessCredentialsUseCase(repoService as any, mockLogger);
}

function makeCredential(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    type: 'KEYCARD_OFFLINE',
    isActive: true,
    ...overrides,
  };
}

// ── defaults ──────────────────────────────────────────────────────────────────

describe('ListAccessCredentialsUseCase — defaults', () => {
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

describe('ListAccessCredentialsUseCase — filters', () => {
  beforeEach(() => jest.clearAllMocks());

  it('applies ids filter when provided', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [makeCredential()],
      1,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ ids: [1, 2] });
    expect(qb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('id IN'),
      expect.objectContaining({ ids: [1, 2] }),
    );
  });

  it('applies types filter when provided', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ types: ['PIN_CODE_ONLINE'] as any });
    expect(qb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('type IN'),
      expect.objectContaining({ types: ['PIN_CODE_ONLINE'] }),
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
});

// ── response ──────────────────────────────────────────────────────────────────

describe('ListAccessCredentialsUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls buildListResponse with correct data', async () => {
    const creds = [makeCredential({ id: 1 }), makeCredential({ id: 2 })];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      creds,
      2,
    ]);
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({ data: creds, total: 2 }),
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
