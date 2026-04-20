import { NotFoundException } from '@nestjs/common';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';

import { ListAccessKeysUseCase } from './list-access-keys.use-case';

/**
 * Unit tests for ListAccessKeysUseCase.
 *
 * Business rules:
 *  1. Applies filters when provided (ids, types, extensions, isRecorded, etc.)
 *  2. Throws NotFoundException when any requested ID is not in the results
 *  3. Uses default pagination when not provided (page=1, limit=10)
 *  4. Passes results through buildListResponse
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applySensitiveFields: jest.fn(),
    applyRelations: jest.fn(),
    applySorting: jest.fn(),
    applyPagination: jest.fn(),
    getEntitiesByQueryBuilder: jest.fn(),
  },
  buildListResponse: jest.fn(),
  ValidationUtils: { validateRequiredFields: jest.fn() },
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
  return {
    createQueryBuilder: jest.fn().mockReturnValue(makeQueryBuilder()),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

function makeAccessKey(id: number): any {
  return { id, type: 'MOBILE_ACCESS_KEY', isActive: true };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new ListAccessKeysUseCase(repoService as any, mockLogger);
}

// ── query filters ─────────────────────────────────────────────────────────────

describe('ListAccessKeysUseCase — filters', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    (buildListResponse as jest.Mock).mockReturnValue({
      data: [],
      meta: {},
      links: {},
    });
  });

  it('executes successfully without filters', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({})).resolves.toBeDefined();
  });

  it('calls applyActiveFilter', async () => {
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalled();
  });

  it('calls applyFieldSelection', async () => {
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(RepositoryUtils.applyFieldSelection).toHaveBeenCalled();
  });

  it('calls applyRelations', async () => {
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(RepositoryUtils.applyRelations).toHaveBeenCalled();
  });

  it('calls applySorting', async () => {
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(RepositoryUtils.applySorting).toHaveBeenCalled();
  });

  it('calls applyPagination', async () => {
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(RepositoryUtils.applyPagination).toHaveBeenCalled();
  });

  it('calls applySensitiveFields when includeSensitiveFields is true', async () => {
    const useCase = makeUseCase();
    await useCase.execute({ includeSensitiveFields: true });
    expect(RepositoryUtils.applySensitiveFields).toHaveBeenCalled();
  });

  it('does NOT call applySensitiveFields by default', async () => {
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(RepositoryUtils.applySensitiveFields).not.toHaveBeenCalled();
  });
});

// ── pagination defaults ───────────────────────────────────────────────────────

describe('ListAccessKeysUseCase — pagination defaults', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    (buildListResponse as jest.Mock).mockReturnValue({
      data: [],
      meta: {},
      links: {},
    });
  });

  it('calls buildListResponse with default page=1 and limit=10', async () => {
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, limit: 10 }),
    );
  });

  it('calls buildListResponse with default sort=id and order=ASC', async () => {
    const useCase = makeUseCase();
    await useCase.execute({});
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({
        sort: COMMON_PAGINATION_SORT_ENUM.ID,
        order: COMMON_PAGINATION_ORDER_ENUM.ASC,
      }),
    );
  });

  it('uses provided page and limit', async () => {
    const useCase = makeUseCase();
    await useCase.execute({ page: 3, limit: 20 });
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({ page: 3, limit: 20 }),
    );
  });
});

// ── missing IDs validation ────────────────────────────────────────────────────

describe('ListAccessKeysUseCase — missing IDs validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (buildListResponse as jest.Mock).mockReturnValue({
      data: [],
      meta: {},
      links: {},
    });
  });

  it('throws NotFoundException when a requested id is not in the results', async () => {
    const foundKeys = [makeAccessKey(1), makeAccessKey(2)];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      foundKeys,
      2,
    ]);
    const useCase = makeUseCase();
    await expect(useCase.execute({ ids: [1, 2, 99] })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('error message includes the missing id', async () => {
    const foundKeys = [makeAccessKey(1)];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      foundKeys,
      1,
    ]);
    const useCase = makeUseCase();
    await expect(useCase.execute({ ids: [1, 55] })).rejects.toThrow('55');
  });

  it('does not throw when all requested ids are found', async () => {
    const foundKeys = [makeAccessKey(1), makeAccessKey(2)];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      foundKeys,
      2,
    ]);
    const useCase = makeUseCase();
    await expect(useCase.execute({ ids: [1, 2] })).resolves.toBeDefined();
  });

  it('skips ID validation when ids is not provided', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    const useCase = makeUseCase();
    await expect(useCase.execute({})).resolves.toBeDefined();
  });
});

// ── buildListResponse passthrough ─────────────────────────────────────────────

describe('ListAccessKeysUseCase — buildListResponse', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns the result from buildListResponse', async () => {
    const mockResponse = {
      data: [makeAccessKey(1)],
      meta: { pagination: { total: 1 } },
      links: {},
    };
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [makeAccessKey(1)],
      1,
    ]);
    (buildListResponse as jest.Mock).mockReturnValue(mockResponse);

    const useCase = makeUseCase();
    const result = await useCase.execute({ page: 1, limit: 10 });
    expect(result).toBe(mockResponse);
  });

  it('passes data and total to buildListResponse', async () => {
    const keys = [makeAccessKey(1), makeAccessKey(2)];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      keys,
      2,
    ]);
    (buildListResponse as jest.Mock).mockReturnValue({});

    const useCase = makeUseCase();
    await useCase.execute({ page: 1, limit: 10 });
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({ data: keys, total: 2 }),
    );
  });
});
