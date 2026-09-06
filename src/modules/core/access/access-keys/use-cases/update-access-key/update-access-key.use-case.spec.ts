import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { UpdateAccessKeyUseCase } from './update-access-key.use-case';

/**
 * Unit tests for UpdateAccessKeyUseCase.
 *
 * Business rules:
 *  1. Requires id field
 *  2. Throws NotFoundException when accessKey not found
 *  3. Throws UnprocessableEntityException when new accessCredentialId is invalid
 *  4. Throws UnprocessableEntityException when new lockSlotId is invalid
 *  5. Throws BadRequestException when validFrom >= validTo
 *  6. Returns existing key when no update data is provided
 *  7. Deactivates other active keys with the same value
 *  8. Sets invalidatedAt automatically when isInvalidated=true without invalidatedAt
 *  9. Returns updated key wrapped in { data }
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    getEntityByFieldName: jest.fn(),
    update: jest.fn(),
    save: jest.fn().mockResolvedValue(undefined),
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applySensitiveFields: jest.fn(),
    applyRelations: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
    getEntitiesByQueryBuilder: jest.fn(),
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

function makeAccessKey(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    accessCredentialId: 10,
    lockSlotId: 20,
    value: 'original-value',
    isActive: true,
    isInvalidated: false,
    invalidatedAt: null,
    ...overrides,
  };
}

function makeQueryBuilder(findResult: any[] = []) {
  const set = jest.fn().mockResolvedValue(undefined);
  const of = jest.fn().mockReturnValue({ set });
  const relation = jest.fn().mockReturnValue({ of });
  const where = jest.fn().mockReturnThis();
  (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
    findResult,
    findResult.length,
  ]);
  return { relation, of, set, where };
}

function makeRepository(findResult: any[] = []) {
  const qb = makeQueryBuilder(findResult);
  return {
    createQueryBuilder: jest.fn().mockReturnValue(qb),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo), _repo: repo };
}

function makeGetAccessKeyUseCase(key: any, shouldThrow = false) {
  return {
    execute: shouldThrow
      ? jest.fn().mockRejectedValue(new NotFoundException('not found'))
      : jest.fn().mockResolvedValue({ data: key }),
  };
}

function makeUseCase({
  existingKey = makeAccessKey(),
  keyNotFound = false,
  updatedKey = existingKey,
  repoService = makeRepositoryService(),
}: {
  existingKey?: any;
  keyNotFound?: boolean;
  updatedKey?: any;
  repoService?: any;
} = {}) {
  const getAccessKeyUseCase = keyNotFound
    ? makeGetAccessKeyUseCase(null, true)
    : {
        execute: jest
          .fn()
          .mockResolvedValueOnce({ data: existingKey })
          .mockResolvedValueOnce({ data: updatedKey }),
      };

  return {
    useCase: new UpdateAccessKeyUseCase(
      repoService,
      mockLogger,
      getAccessKeyUseCase as any,
      {
        handlePinOnlineKeyUpdate: jest.fn().mockResolvedValue(undefined),
      } as any,
    ),
    getAccessKeyUseCase,
    repoService,
  };
}

const BASE_DTO = { id: 1 };

// ── input validation ──────────────────────────────────────────────────────────

describe('UpdateAccessKeyUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls ValidationUtils.validateRequiredFields with id', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new BadRequestException('id required');
    });
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith(
      expect.objectContaining({ id: undefined }),
    );
  });
});

// ── key not found ─────────────────────────────────────────────────────────────

describe('UpdateAccessKeyUseCase — key not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when getAccessKeyUseCase throws', async () => {
    const { useCase } = makeUseCase({ keyNotFound: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(NotFoundException);
  });

  it('error message says AccessKey not found', async () => {
    const { useCase } = makeUseCase({ keyNotFound: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      'AccessKey not found',
    );
  });
});

// ── relation validation ───────────────────────────────────────────────────────

describe('UpdateAccessKeyUseCase — relation validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when new accessCredentialId is not found', async () => {
    const existingKey = makeAccessKey({ accessCredentialId: 10 });
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockRejectedValue(
      new Error('not found'),
    );
    const { useCase } = makeUseCase({ existingKey });
    await expect(
      useCase.execute({ id: 1, accessCredentialId: 999 }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('does NOT validate accessCredentialId when it matches existing value', async () => {
    const existingKey = makeAccessKey({ accessCredentialId: 10 });
    (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);
    const repoService = makeRepositoryService();
    const { useCase } = makeUseCase({ existingKey, repoService });
    // Same accessCredentialId — should not call getEntityByFieldName
    await useCase.execute({ id: 1, accessCredentialId: 10 });
    expect(RepositoryUtils.getEntityByFieldName).not.toHaveBeenCalled();
  });

  it('throws UnprocessableEntityException when new lockSlotId is not found', async () => {
    const existingKey = makeAccessKey({ lockSlotId: 20 });
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockRejectedValue(
      new Error('not found'),
    );
    const { useCase } = makeUseCase({ existingKey });
    await expect(useCase.execute({ id: 1, lockSlotId: 999 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});

// ── date range validation ─────────────────────────────────────────────────────

describe('UpdateAccessKeyUseCase — date range validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when validFrom is after validTo', async () => {
    const existingKey = makeAccessKey();
    const { useCase } = makeUseCase({ existingKey });
    await expect(
      useCase.execute({
        id: 1,
        validFrom: new Date('2024-06-01'),
        validTo: new Date('2024-01-01'),
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when validFrom equals validTo', async () => {
    const existingKey = makeAccessKey();
    const { useCase } = makeUseCase({ existingKey });
    await expect(
      useCase.execute({
        id: 1,
        validFrom: new Date('2024-01-01'),
        validTo: new Date('2024-01-01'),
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('does not throw when validFrom is before validTo', async () => {
    const existingKey = makeAccessKey();
    (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);
    const repoService = makeRepositoryService();
    const { useCase } = makeUseCase({ existingKey, repoService });
    await expect(
      useCase.execute({
        id: 1,
        validFrom: new Date('2024-01-01'),
        validTo: new Date('2024-12-31'),
      }),
    ).resolves.toBeDefined();
  });
});

// ── no-op when nothing to update ─────────────────────────────────────────────

describe('UpdateAccessKeyUseCase — no-op', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns the existing key when no update fields are provided', async () => {
    const existingKey = makeAccessKey({ id: 5 });
    const { useCase } = makeUseCase({ existingKey });
    const result = await useCase.execute({ id: 1 });
    expect(result).toEqual({ data: existingKey });
    expect(RepositoryUtils.update).not.toHaveBeenCalled();
  });
});

// ── deactivates duplicate values ──────────────────────────────────────────────

describe('UpdateAccessKeyUseCase — deactivates duplicate values', () => {
  beforeEach(() => jest.clearAllMocks());

  it('deactivates existing keys with the same value', async () => {
    const existingKey = makeAccessKey({ id: 1, value: 'old-value' });
    const duplicateKey = makeAccessKey({
      id: 2,
      accessCredentialId: 99,
      value: 'new-value',
      isActive: true,
    });
    const repo = makeRepository([duplicateKey]);
    const repoService = makeRepositoryService(repo);
    (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);

    const { useCase } = makeUseCase({ existingKey, repoService });
    await useCase.execute({ id: 1, value: 'new-value' });

    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({ isActive: false }),
      }),
    );
  });

  it('does not deactivate the key being updated (self-exclusion)', async () => {
    const existingKey = makeAccessKey({ id: 1, value: 'old-value' });
    // getEntitiesByQueryBuilder returns the key itself (same id) — self-exclusion applies
    const repo = makeRepository([existingKey]);
    const repoService = makeRepositoryService(repo);
    (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);

    const { useCase } = makeUseCase({ existingKey, repoService });
    await useCase.execute({ id: 1, value: 'new-value' });

    // RepositoryUtils.save should not be called for deactivation (self excluded)
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });

  it('does not deactivate sibling keys of the same access credential', async () => {
    const existingKey = makeAccessKey({
      id: 1,
      accessCredentialId: 10,
      value: 'old-value',
    });
    const siblingKey = makeAccessKey({
      id: 2,
      accessCredentialId: 10,
      value: 'new-value',
      isActive: true,
    });
    const repo = makeRepository([siblingKey]);
    const repoService = makeRepositoryService(repo);
    (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);

    const { useCase } = makeUseCase({ existingKey, repoService });
    await useCase.execute({ id: 1, value: 'new-value' });

    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });
});

// ── invalidatedAt auto-set ────────────────────────────────────────────────────

describe('UpdateAccessKeyUseCase — invalidatedAt auto-set', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sets invalidatedAt to current date when isInvalidated=true without explicit invalidatedAt', async () => {
    const existingKey = makeAccessKey();
    (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);
    const repoService = makeRepositoryService();
    const { useCase } = makeUseCase({ existingKey, repoService });

    await useCase.execute({ id: 1, isInvalidated: true });

    const updateCall = (RepositoryUtils.update as jest.Mock).mock.calls[0][0];
    expect(updateCall.partialEntity.invalidatedAt).toBeInstanceOf(Date);
    expect(updateCall.partialEntity.isInvalidated).toBe(true);
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('UpdateAccessKeyUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns updated key wrapped in { data }', async () => {
    const existingKey = makeAccessKey();
    const updatedKey = makeAccessKey({ value: 'updated-value' });
    (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);
    const repoService = makeRepositoryService();
    const { useCase } = makeUseCase({ existingKey, updatedKey, repoService });

    const result = await useCase.execute({ id: 1, value: 'updated-value' });
    expect(result).toHaveProperty('data');
    expect(result.data).toBe(updatedKey);
  });
});
