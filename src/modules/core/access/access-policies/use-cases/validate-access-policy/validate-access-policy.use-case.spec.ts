import { BadRequestException, NotFoundException } from '@nestjs/common';

import {
  type ValidateAccessPolicyResponse,
  ValidateAccessPolicyUseCase,
} from './validate-access-policy.use-case';

/**
 * Unit tests for ValidateAccessPolicyUseCase.
 *
 * Two layers under test:
 *  A) validateForAccessCredential() — pure function, no mocks needed
 *  B) execute() — input validation + DB lookup + response
 */

// ---- mock RepositoryUtils ----

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  leftJoinAndSelect: jest.fn().mockReturnThis(),
};

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils } from 'src/shared/common/utils';

function makeRepository() {
  return {
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

function makeUseCase(repo?: any) {
  return new ValidateAccessPolicyUseCase(
    makeRepositoryService(repo) as any,
    mockLogger,
  );
}

// ---- helpers ----

const VALID_DATES = {
  validFrom: new Date('2025-01-01'),
  validTo: new Date('2026-01-01'),
};

function makeAccessPolicy(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    isActive: true,
    validFrom: VALID_DATES.validFrom,
    validTo: VALID_DATES.validTo,
    buildings: [{ id: 10 }],
    floors: [],
    spaces: [],
    subSpaces: [],
    ...overrides,
  };
}

// ================================================================
// A) validateForAccessCredential — pure logic, no DB
// ================================================================

describe('ValidateAccessPolicyUseCase.validateForAccessCredential', () => {
  let useCase: ValidateAccessPolicyUseCase;

  beforeEach(() => {
    useCase = makeUseCase();
  });

  it('returns invalid when validFrom is missing', () => {
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({ validFrom: null, buildings: [{ id: 1 }] }),
    );
    expect(result.isValid).toBe(false);
    expect(result.reason).toMatch(/valid date range/);
  });

  it('returns invalid when validTo is missing', () => {
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({ validTo: null, buildings: [{ id: 1 }] }),
    );
    expect(result.isValid).toBe(false);
    expect(result.reason).toMatch(/valid date range/);
  });

  it('returns invalid when validFrom is after validTo', () => {
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({
        validFrom: new Date('2026-06-01'),
        validTo: new Date('2025-01-01'),
        buildings: [{ id: 1 }],
      }),
    );
    expect(result.isValid).toBe(false);
    expect(result.reason).toMatch(/valid date range/);
  });

  it('returns invalid when dates are valid but no entities provided', () => {
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({
        buildings: [],
        floors: [],
        spaces: [],
        subSpaces: [],
      }),
    );
    expect(result.isValid).toBe(false);
    expect(result.reason).toMatch(/entities/);
  });

  it('returns valid when dates are correct and buildings provided', () => {
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({ buildings: [{ id: 1 }] }),
    );
    expect(result).toEqual<ValidateAccessPolicyResponse>({ isValid: true });
  });

  it('returns valid when dates are correct and floors provided', () => {
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({ buildings: [], floors: [{ id: 5 }] }),
    );
    expect(result.isValid).toBe(true);
  });

  it('returns valid when dates are correct and spaces provided', () => {
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({ buildings: [], spaces: [{ id: 7 }] }),
    );
    expect(result.isValid).toBe(true);
  });

  it('returns valid when dates are correct and subSpaces provided', () => {
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({ buildings: [], subSpaces: [{ id: 9 }] }),
    );
    expect(result.isValid).toBe(true);
  });

  it('accepts validFrom === validTo (same-day access-policy)', () => {
    const sameDay = new Date('2025-06-01');
    const result = useCase.validateForAccessCredential(
      makeAccessPolicy({ validFrom: sameDay, validTo: sameDay }),
    );
    expect(result.isValid).toBe(true);
  });
});

// ================================================================
// B) execute — input validation + DB
// ================================================================

describe('ValidateAccessPolicyUseCase.execute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
  });

  it('throws BadRequestException when id is not provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
    await expect(useCase.execute({ id: 0 } as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws NotFoundException when access-policy does not exist', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('returns isValid: true for a valid access-policy', async () => {
    const perm = makeAccessPolicy();
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      perm,
    );

    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 1 });

    expect(result.data.isValid).toBe(true);
    expect(result.data.reason).toBeUndefined();
  });

  it('returns isValid: false with reason for a access-policy with no entities', async () => {
    const perm = makeAccessPolicy({
      buildings: [],
      floors: [],
      spaces: [],
      subSpaces: [],
    });
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      perm,
    );

    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 1 });

    expect(result.data.isValid).toBe(false);
    expect(result.data.reason).toBeDefined();
  });

  it('adds leftJoinAndSelect calls when includeDetails is true', async () => {
    const perm = makeAccessPolicy();
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      perm,
    );

    const useCase = makeUseCase();
    await useCase.execute({ id: 1, includeDetails: true });

    expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'accessPolicy.buildings',
      'buildings',
    );
  });

  it('skips leftJoinAndSelect when includeDetails is false', async () => {
    const perm = makeAccessPolicy();
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      perm,
    );

    const useCase = makeUseCase();
    await useCase.execute({ id: 1, includeDetails: false });

    expect(mockQueryBuilder.leftJoinAndSelect).not.toHaveBeenCalled();
  });
});
