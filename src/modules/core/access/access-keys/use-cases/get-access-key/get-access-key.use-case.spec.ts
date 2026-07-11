import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import { GetAccessKeyUseCase } from './get-access-key.use-case';

/**
 * Unit tests for GetAccessKeyUseCase.
 *
 * Business rules:
 *  1. Input validation: requires id OR (type AND value)
 *  2. Returns NotFoundException when key not found
 *  3. Returns { data: key } on success
 *  4. Applies active filter via RepositoryUtils
 *  5. Applies sensitive fields only when includeSensitiveFields is true
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applySensitiveFields: jest.fn(),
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

function makeAccessKey(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    type: 'MOBILE_KEY',
    value: 'key-value',
    isActive: true,
    raw: 'sensitive-raw-data',
    ...overrides,
  };
}

function makeUseCase(repoService = makeRepositoryService()) {
  return new GetAccessKeyUseCase(repoService as any, mockLogger);
}

// ── input validation ──────────────────────────────────────────────────────────

describe('GetAccessKeyUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when neither id nor type+value are provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException when type is provided without value', async () => {
    const useCase = makeUseCase();
    await expect(
      useCase.execute({ type: 'MOBILE_KEY' } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when value is provided without type', async () => {
    const useCase = makeUseCase();
    await expect(
      useCase.execute({ value: 'some-value' } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('does not throw when id is provided', async () => {
    const repoService = makeRepositoryService();
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeAccessKey(),
    );
    const useCase = makeUseCase(repoService);
    await expect(useCase.execute({ id: 1 })).resolves.toBeDefined();
  });

  it('does not throw when both type and value are provided', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeAccessKey(),
    );
    const useCase = makeUseCase();
    await expect(
      useCase.execute({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        value: 'key-value',
      }),
    ).resolves.toBeDefined();
  });
});

// ── key not found ─────────────────────────────────────────────────────────────

describe('GetAccessKeyUseCase — key not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when getEntityByQueryBuilder returns null (by id)', async () => {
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

  it('throws NotFoundException when not found by type and value', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(
      useCase.execute({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        value: '1234',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('error message includes type and value when querying by type+value', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(
      useCase.execute({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        value: '1234',
      }),
    ).rejects.toThrow('PIN_CODE_ONLINE');
  });
});

// ── successful retrieval ──────────────────────────────────────────────────────

describe('GetAccessKeyUseCase — successful retrieval', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: key } on success', async () => {
    const key = makeAccessKey({ id: 7 });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      key,
    );
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 7 });
    expect(result).toEqual({ data: key });
  });

  it('calls RepositoryUtils.applyActiveFilter', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeAccessKey(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyActiveFilter).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyFieldSelection', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeAccessKey(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyFieldSelection).toHaveBeenCalled();
  });

  it('calls RepositoryUtils.applyRelations', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeAccessKey(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applyRelations).toHaveBeenCalled();
  });
});

// ── sensitive fields ──────────────────────────────────────────────────────────

describe('GetAccessKeyUseCase — sensitive fields', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does NOT call applySensitiveFields by default', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeAccessKey(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.applySensitiveFields).not.toHaveBeenCalled();
  });

  it('calls applySensitiveFields when includeSensitiveFields is true', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      makeAccessKey(),
    );
    const useCase = makeUseCase();
    await useCase.execute({ id: 1, includeSensitiveFields: true });
    expect(RepositoryUtils.applySensitiveFields).toHaveBeenCalled();
  });
});
