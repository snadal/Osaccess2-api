import { BadRequestException, NotFoundException } from '@nestjs/common';

import { GetAccessProfileUseCase } from './get-access-profile.use-case';

/**
 * Unit tests for GetAccessProfileUseCase.
 *
 * Business rules:
 *  1. Requires id OR name (BadRequestException if neither)
 *  2. NotFoundException when not found (message includes identifier)
 *  3. Returns { data: profile } on success
 *  4. Applies active filter, field selection, relations via RepositoryUtils
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils } from 'src/shared/common/utils';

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

function makeProfile(overrides: Partial<any> = {}): any {
  return { id: 1, name: 'Default Profile', isActive: true, ...overrides };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new GetAccessProfileUseCase(repoService as any, mockLogger);
}

// ── input validation ──────────────────────────────────────────────────────────

describe('GetAccessProfileUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when neither id nor name is provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('does not throw when id is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeProfile(),
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 1 })).resolves.toBeDefined();
  });

  it('does not throw when name is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeProfile(),
    );
    const useCase = makeUseCase();
    await expect(
      useCase.execute({ name: 'Default Profile' }),
    ).resolves.toBeDefined();
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('GetAccessProfileUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when not found by id', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('error message includes id when querying by id', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 42 })).rejects.toThrow('42');
  });

  it('throws NotFoundException when not found by name', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ name: 'Nonexistent' })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('error message includes name when querying by name', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ name: 'Nonexistent' })).rejects.toThrow(
      'Nonexistent',
    );
  });
});

// ── successful retrieval ──────────────────────────────────────────────────────

describe('GetAccessProfileUseCase — successful retrieval', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: profile } on success by id', async () => {
    const profile = makeProfile({ id: 7 });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      profile,
    );
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 7 });
    expect(result).toEqual({ data: profile });
  });

  it('returns { data: profile } on success by name', async () => {
    const profile = makeProfile({ name: 'VIP Profile' });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      profile,
    );
    const useCase = makeUseCase();
    const result = await useCase.execute({ name: 'VIP Profile' });
    expect(result).toEqual({ data: profile });
  });

  it('calls RepositoryUtils.applyActiveFilter', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeProfile(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyFieldSelection', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeProfile(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyFieldSelection).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyRelations', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeProfile(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyRelations).toHaveBeenCalled();
  });
});
