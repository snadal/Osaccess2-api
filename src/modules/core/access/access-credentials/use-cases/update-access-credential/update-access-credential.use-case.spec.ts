import { NotFoundException } from '@nestjs/common';

import { UpdateAccessCredentialUseCase } from './update-access-credential.use-case';

/**
 * Unit tests for UpdateAccessCredentialUseCase.
 *
 * Business rules:
 *  1. Requires id (ValidationUtils.validateRequiredFields)
 *  2. NotFoundException when credential not found
 *  3. Validates date range
 *  4. Returns existing credential when nothing to update
 *  5. Calls RepositoryUtils.update with partial data
 *  6. Returns updated credential
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    update: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
    validateDateRange: jest.fn(),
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

function makeCredential(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    type: 'KEYCARD_OFFLINE',
    isActive: true,
    ...overrides,
  };
}

function makeRepository() {
  return {
    createQueryBuilder: jest.fn(),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

function makeGetUseCase(credential: any = makeCredential()) {
  return { execute: jest.fn().mockResolvedValue({ data: credential }) };
}

function makeUseCase(
  getUseCase = makeGetUseCase(),
  repoService = makeRepositoryService(),
) {
  return new UpdateAccessCredentialUseCase(
    repoService as any,
    mockLogger,
    getUseCase as any,
  );
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('UpdateAccessCredentialUseCase — id validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls validateRequiredFields with id', async () => {
    const getUseCase = makeGetUseCase();
    const useCase = makeUseCase(getUseCase);
    await useCase.execute({ id: 5 });
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      id: 5,
    });
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('UpdateAccessCredentialUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('wraps getAccessCredential error as NotFoundException', async () => {
    const getUseCase = {
      execute: jest.fn().mockRejectedValue(new NotFoundException('not found')),
    };
    const useCase = makeUseCase(getUseCase as any);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('logs warning when credential not found', async () => {
    const getUseCase = {
      execute: jest.fn().mockRejectedValue(new Error('not found')),
    };
    const useCase = makeUseCase(getUseCase as any);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow();
    expect(mockLogger.warn).toHaveBeenCalled();
  });
});

// ── no-op ─────────────────────────────────────────────────────────────────────

describe('UpdateAccessCredentialUseCase — no-op when nothing to update', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns existing credential when only id is provided', async () => {
    const credential = makeCredential({ id: 3 });
    const getUseCase = makeGetUseCase(credential);
    const useCase = makeUseCase(getUseCase);
    const result = await useCase.execute({ id: 3 });
    expect(result).toEqual({ data: credential });
    expect(RepositoryUtils.update).not.toHaveBeenCalled();
  });
});

// ── date validation ───────────────────────────────────────────────────────────

describe('UpdateAccessCredentialUseCase — date validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls validateDateRange with validFrom and validTo', async () => {
    const getUseCase = makeGetUseCase();
    const useCase = makeUseCase(getUseCase);
    const validFrom = new Date('2024-01-01');
    const validTo = new Date('2024-12-31');
    await useCase.execute({ id: 1, validFrom, validTo });
    expect(ValidationUtils.validateDateRange).toHaveBeenCalledWith(
      validFrom,
      validTo,
    );
  });
});

// ── update flow ───────────────────────────────────────────────────────────────

describe('UpdateAccessCredentialUseCase — update flow', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls RepositoryUtils.update with partial data (excluding id)', async () => {
    const credential = makeCredential({ id: 1 });
    const updated = makeCredential({ id: 1, type: 'PIN_CODE_ONLINE' });
    const getUseCase = {
      execute: jest
        .fn()
        .mockResolvedValueOnce({ data: credential })
        .mockResolvedValueOnce({ data: updated }),
    };
    const useCase = makeUseCase(getUseCase as any);
    await useCase.execute({ id: 1, type: 'PIN_CODE_ONLINE' as any });
    expect(RepositoryUtils.update).toHaveBeenCalledWith(
      expect.objectContaining({ criteria: 1 }),
    );
  });

  it('returns the updated credential', async () => {
    const credential = makeCredential({ id: 1 });
    const updated = makeCredential({ id: 1, type: 'PIN_CODE_ONLINE' });
    const getUseCase = {
      execute: jest
        .fn()
        .mockResolvedValueOnce({ data: credential })
        .mockResolvedValueOnce({ data: updated }),
    };
    const useCase = makeUseCase(getUseCase as any);
    const result = await useCase.execute({
      id: 1,
      type: 'PIN_CODE_ONLINE' as any,
    });
    expect(result).toEqual({ data: updated });
  });
});
