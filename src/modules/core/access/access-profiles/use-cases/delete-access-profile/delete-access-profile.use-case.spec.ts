import { NotFoundException } from '@nestjs/common';

import { DeleteAccessProfileUseCase } from './delete-access-profile.use-case';

/**
 * Unit tests for DeleteAccessProfileUseCase.
 *
 * Business rules:
 *  1. Requires id (ValidationUtils.validateRequiredFields)
 *  2. NotFoundException when profile not found (only active profiles)
 *  3. Soft-deletes: isActive=false, deletedAt set, users=[]]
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

function makeProfile(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Default Profile',
    isActive: true,
    deletedAt: null,
    users: [{ id: 10 }],
    ...overrides,
  };
}

function makeRepository(profile: any = makeProfile()) {
  (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
    profile,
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
  return new DeleteAccessProfileUseCase(repoService as any, mockLogger);
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('DeleteAccessProfileUseCase — id validation', () => {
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

describe('DeleteAccessProfileUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when profile not found', async () => {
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
        alias: 'accessProfile',
        includeDeleted: false,
      }),
    );
    expect(RepositoryUtils.getEntityByQueryBuilder).toHaveBeenCalled();
  });
});

// ── soft delete ───────────────────────────────────────────────────────────────

describe('DeleteAccessProfileUseCase — soft delete', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sets isActive to false', async () => {
    const profile = makeProfile();
    const repoService = makeRepositoryService(makeRepository(profile));
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(profile.isActive).toBe(false);
  });

  it('sets deletedAt to a Date', async () => {
    const profile = makeProfile();
    const repoService = makeRepositoryService(makeRepository(profile));
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(profile.deletedAt).toBeInstanceOf(Date);
  });

  it('clears users array', async () => {
    const profile = makeProfile({ users: [{ id: 10 }, { id: 11 }] });
    const repoService = makeRepositoryService(makeRepository(profile));
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(profile.users).toEqual([]);
  });

  it('calls RepositoryUtils.save with the profile', async () => {
    const profile = makeProfile();
    const repo = makeRepository(profile);
    const repoService = makeRepositoryService(repo);
    const useCase = makeUseCase(repoService);
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({ entity: profile }),
    );
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('DeleteAccessProfileUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns success message', async () => {
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 1 });
    expect(result).toEqual({
      data: { message: 'AccessProfile deleted successfully' },
    });
  });
});
