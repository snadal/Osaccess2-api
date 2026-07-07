import { BadRequestException, NotFoundException } from '@nestjs/common';

import { GetAccessPolicyUseCase } from './get-access-policy.use-case';

/**
 * Unit tests for GetAccessPolicyUseCase.
 *
 * Business rules:
 *  1. Requires id OR code (BadRequestException if neither)
 *  2. NotFoundException when not found (different messages for id vs code)
 *  3. Code lookup normalizes to TRIM(UPPER(...))
 *  4. Returns { data: policy } on success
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

function makePolicy(overrides: Partial<any> = {}): any {
  return { id: 1, code: 'POL-001', isActive: true, ...overrides };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new GetAccessPolicyUseCase(repoService as any, mockLogger);
}

// ── input validation ──────────────────────────────────────────────────────────

describe('GetAccessPolicyUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when neither id nor code is provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException when code is empty string', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({ code: '   ' } as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('does not throw when id is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makePolicy(),
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 1 })).resolves.toBeDefined();
  });

  it('does not throw when code is provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makePolicy(),
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ code: 'POL-001' })).resolves.toBeDefined();
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('GetAccessPolicyUseCase — not found', () => {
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

  it('throws NotFoundException when not found by code', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ code: 'MISSING' })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('error message includes normalized code when querying by code', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ code: 'missing' })).rejects.toThrow(
      'MISSING',
    );
  });
});

// ── successful retrieval ──────────────────────────────────────────────────────

describe('GetAccessPolicyUseCase — successful retrieval', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: policy } on success by id', async () => {
    const policy = makePolicy({ id: 7 });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      policy,
    );
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 7 });
    expect(result).toEqual({ data: policy });
  });

  it('returns { data: policy } on success by code', async () => {
    const policy = makePolicy({ code: 'POL-001' });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      policy,
    );
    const useCase = makeUseCase();
    const result = await useCase.execute({ code: 'pol-001' });
    expect(result).toEqual({ data: policy });
  });

  it('calls RepositoryUtils.applyActiveFilter', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makePolicy(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyFieldSelection', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makePolicy(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyFieldSelection).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyRelations', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makePolicy(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyRelations).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.ensureDeferredRelationJoinColumns', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makePolicy(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(
      RepositoryUtils.ensureDeferredRelationJoinColumns,
    ).toHaveBeenCalled();
  });
});
