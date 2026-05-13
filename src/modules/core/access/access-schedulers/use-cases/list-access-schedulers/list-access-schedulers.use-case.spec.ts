import { ListAccessSchedulersUseCase } from './list-access-schedulers.use-case';

/**
 * Unit tests for ListAccessSchedulersUseCase.
 *
 * Business rules:
 *  1. Defaults: page=1, limit=10, sort=ID, order=ASC
 *  2. Filters: ids, names, extensions, search (LIKE on name)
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
  return new ListAccessSchedulersUseCase(mockLogger, repoService as any);
}

function makeScheduler(overrides: Partial<any> = {}): any {
  return { id: 1, name: 'Morning', isActive: true, ...overrides };
}

// ── defaults ──────────────────────────────────────────────────────────────────

describe('ListAccessSchedulersUseCase — defaults', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses ID sort and ASC order by default', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase();
    await useCase.execute({});
    const callArgs = (buildListResponse as jest.Mock).mock.calls[0][0];
    expect(callArgs.sort).toBe('id');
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

describe('ListAccessSchedulersUseCase — filters', () => {
  beforeEach(() => jest.clearAllMocks());

  it('applies ids filter when provided', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [makeScheduler()],
      1,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ ids: [1, 2] });
    expect(qb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('id IN'),
      expect.objectContaining({ ids: [1, 2] }),
    );
  });

  it('applies names filter when provided', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ names: ['Morning', 'Evening'] });
    expect(qb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('name IN'),
      expect.objectContaining({ names: ['Morning', 'Evening'] }),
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

  it('applies search filter (LOWER LIKE) when search is provided', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ search: 'morning' });
    expect(qb.andWhere).toHaveBeenCalledWith(
      expect.stringContaining('LOWER'),
      expect.objectContaining({ q: '%morning%' }),
    );
  });

  it('does NOT apply search filter when search is whitespace', async () => {
    const repoService = makeRepositoryService();
    const qb = repoService._repo._qb;
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ search: '  ' });
    const calls = qb.andWhere.mock.calls;
    const hasSearch = calls.some(([q]: [string]) => q.includes('LOWER'));
    expect(hasSearch).toBe(false);
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('ListAccessSchedulersUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls buildListResponse with correct data and total', async () => {
    const schedulers = [makeScheduler({ id: 1 }), makeScheduler({ id: 2 })];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      schedulers,
      2,
    ]);
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({ data: schedulers, total: 2 }),
    );
  });
});
