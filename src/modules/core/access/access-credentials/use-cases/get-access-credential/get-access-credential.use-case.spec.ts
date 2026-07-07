import { BadRequestException, NotFoundException } from '@nestjs/common';

import { GetAccessCredentialUseCase } from './get-access-credential.use-case';

/**
 * Unit tests for GetAccessCredentialUseCase.
 *
 * Business rules:
 *  1. Requires id (BadRequestException if missing)
 *  2. NotFoundException when credential not found
 *  3. Returns { data: credential } on success
 *  4. Applies active filter, field selection, relations via RepositoryUtils
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
    ensureDeferredRelationJoinColumns: jest.fn(),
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

function makeCredential(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    type: 'ACCESS_KEYCARD_DATA_ON_CARD',
    isActive: true,
    ...overrides,
  };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new GetAccessCredentialUseCase(repoService as any, mockLogger);
}

// ── input validation ──────────────────────────────────────────────────────────

describe('GetAccessCredentialUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when id is not provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException when id is null', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: null } as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('does not throw when id is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeCredential(),
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 1 })).resolves.toBeDefined();
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('GetAccessCredentialUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when getEntityByQueryBuilder returns null', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('error message includes the id', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 42 })).rejects.toThrow('42');
  });
});

// ── successful retrieval ──────────────────────────────────────────────────────

describe('GetAccessCredentialUseCase — successful retrieval', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: credential } on success', async () => {
    const credential = makeCredential({ id: 5 });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      credential,
    );
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 5 });
    expect(result).toEqual({ data: credential });
  });

  it('calls RepositoryUtils.applyActiveFilter', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeCredential(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyFieldSelection', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeCredential(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyFieldSelection).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyRelations', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeCredential(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyRelations).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.ensureDeferredRelationJoinColumns', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeCredential(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(
      RepositoryUtils.ensureDeferredRelationJoinColumns,
    ).toHaveBeenCalled();
  });
});
