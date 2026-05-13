import { NotFoundException } from '@nestjs/common';

import { DeleteAccessSchedulerUseCase } from './delete-access-scheduler.use-case';

/**
 * Unit tests for DeleteAccessSchedulerUseCase.
 *
 * Business rules:
 *  1. Requires id (ValidationUtils.validateRequiredFields)
 *  2. NotFoundException when scheduler not found (only active schedulers)
 *  3. Soft-deletes: isActive=false, isEnabled=false, deletedAt set
 *  4. Returns success message
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    save: jest.fn().mockResolvedValue({}),
    getEntityByQueryBuilder: jest.fn(),
    applyActiveFilter: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeScheduler(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Morning',
    isActive: true,
    isEnabled: true,
    deletedAt: null,
    ...overrides,
  };
}

function makeRepository(scheduler: any = makeScheduler()) {
  (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
    scheduler,
  );
  const mockQb = { where: jest.fn().mockReturnThis() };
  return {
    createQueryBuilder: jest.fn().mockReturnValue(mockQb),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return {
    getRepository: jest.fn().mockResolvedValue(repo),
    _repo: repo,
  };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new DeleteAccessSchedulerUseCase(mockLogger, repoService as any);
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('DeleteAccessSchedulerUseCase — id validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls validateRequiredFields with id', async () => {
    const useCase = makeUseCase();
    await useCase.execute({ id: 5 });
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      id: 5,
    });
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('DeleteAccessSchedulerUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when scheduler not found', async () => {
    const repoService = makeRepositoryService(makeRepository(null));
    const useCase = makeUseCase(repoService);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('applies active-only filter via RepositoryUtils.applyActiveFilter', async () => {
    const repo = makeRepository();
    const repoService = makeRepositoryService(repo);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalledWith(
      expect.objectContaining({
        alias: 'accessScheduler',
        includeDeleted: false,
      }),
    );
    expect(RepositoryUtils.getEntityByQueryBuilder).toHaveBeenCalled();
  });
});

// ── soft delete ───────────────────────────────────────────────────────────────

describe('DeleteAccessSchedulerUseCase — soft delete', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sets isActive to false', async () => {
    const scheduler = makeScheduler();
    const repoService = makeRepositoryService(makeRepository(scheduler));
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(scheduler.isActive).toBe(false);
  });

  it('sets isEnabled to false', async () => {
    const scheduler = makeScheduler();
    const repoService = makeRepositoryService(makeRepository(scheduler));
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(scheduler.isEnabled).toBe(false);
  });

  it('sets deletedAt to a Date', async () => {
    const scheduler = makeScheduler();
    const repoService = makeRepositoryService(makeRepository(scheduler));
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(scheduler.deletedAt).toBeInstanceOf(Date);
  });

  it('calls RepositoryUtils.save with the scheduler', async () => {
    const scheduler = makeScheduler();
    const repo = makeRepository(scheduler);
    const repoService = makeRepositoryService(repo);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({ entity: scheduler }),
    );
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('DeleteAccessSchedulerUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns success message', async () => {
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 1 });
    expect(result).toEqual({
      data: { message: 'Access scheduler deleted successfully' },
    });
  });
});
