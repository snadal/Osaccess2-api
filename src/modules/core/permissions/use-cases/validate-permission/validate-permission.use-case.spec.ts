import { BadRequestException, NotFoundException } from '@nestjs/common';

import {
  type ValidatePermissionResponse,
  ValidatePermissionUseCase,
} from './validate-permission.use-case';

/**
 * Unit tests for ValidatePermissionUseCase.
 *
 * Two layers under test:
 *  A) validateForMethod() — pure function, no mocks needed
 *  B) execute() — input validation + DB lookup + response
 */

// ---- mock RepositoryUtils ----

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  getOne: jest.fn(),
};

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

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
  return new ValidatePermissionUseCase(
    makeRepositoryService(repo) as any,
    mockLogger,
  );
}

// ---- helpers ----

const VALID_DATES = {
  validFrom: new Date('2025-01-01'),
  validTo: new Date('2026-01-01'),
};

function makePermission(overrides: Partial<any> = {}): any {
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
// A) validateForMethod — pure logic, no DB
// ================================================================

describe('ValidatePermissionUseCase.validateForMethod', () => {
  let useCase: ValidatePermissionUseCase;

  beforeEach(() => {
    useCase = makeUseCase();
  });

  it('returns invalid when validFrom is missing', () => {
    const result = useCase.validateForMethod(
      makePermission({ validFrom: null, buildings: [{ id: 1 }] }),
    );
    expect(result.isValid).toBe(false);
    expect(result.reason).toMatch(/valid date range/);
  });

  it('returns invalid when validTo is missing', () => {
    const result = useCase.validateForMethod(
      makePermission({ validTo: null, buildings: [{ id: 1 }] }),
    );
    expect(result.isValid).toBe(false);
    expect(result.reason).toMatch(/valid date range/);
  });

  it('returns invalid when validFrom is after validTo', () => {
    const result = useCase.validateForMethod(
      makePermission({
        validFrom: new Date('2026-06-01'),
        validTo: new Date('2025-01-01'),
        buildings: [{ id: 1 }],
      }),
    );
    expect(result.isValid).toBe(false);
    expect(result.reason).toMatch(/valid date range/);
  });

  it('returns invalid when dates are valid but no entities provided', () => {
    const result = useCase.validateForMethod(
      makePermission({ buildings: [], floors: [], spaces: [], subSpaces: [] }),
    );
    expect(result.isValid).toBe(false);
    expect(result.reason).toMatch(/entities/);
  });

  it('returns valid when dates are correct and buildings provided', () => {
    const result = useCase.validateForMethod(
      makePermission({ buildings: [{ id: 1 }] }),
    );
    expect(result).toEqual<ValidatePermissionResponse>({ isValid: true });
  });

  it('returns valid when dates are correct and floors provided', () => {
    const result = useCase.validateForMethod(
      makePermission({ buildings: [], floors: [{ id: 5 }] }),
    );
    expect(result.isValid).toBe(true);
  });

  it('returns valid when dates are correct and spaces provided', () => {
    const result = useCase.validateForMethod(
      makePermission({ buildings: [], spaces: [{ id: 7 }] }),
    );
    expect(result.isValid).toBe(true);
  });

  it('returns valid when dates are correct and subSpaces provided', () => {
    const result = useCase.validateForMethod(
      makePermission({ buildings: [], subSpaces: [{ id: 9 }] }),
    );
    expect(result.isValid).toBe(true);
  });

  it('accepts validFrom === validTo (same-day permission)', () => {
    const sameDay = new Date('2025-06-01');
    const result = useCase.validateForMethod(
      makePermission({ validFrom: sameDay, validTo: sameDay }),
    );
    expect(result.isValid).toBe(true);
  });
});

// ================================================================
// B) execute — input validation + DB
// ================================================================

describe('ValidatePermissionUseCase.execute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockQueryBuilder.getOne.mockResolvedValue(null);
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

  it('throws NotFoundException when permission does not exist', async () => {
    mockQueryBuilder.getOne.mockResolvedValue(null);
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('returns isValid: true for a valid permission', async () => {
    const perm = makePermission();
    mockQueryBuilder.getOne.mockResolvedValue(perm);

    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 1 });

    expect(result.data.isValid).toBe(true);
    expect(result.data.reason).toBeUndefined();
  });

  it('returns isValid: false with reason for a permission with no entities', async () => {
    const perm = makePermission({
      buildings: [],
      floors: [],
      spaces: [],
      subSpaces: [],
    });
    mockQueryBuilder.getOne.mockResolvedValue(perm);

    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 1 });

    expect(result.data.isValid).toBe(false);
    expect(result.data.reason).toBeDefined();
  });

  it('adds leftJoinAndSelect calls when includeDetails is true', async () => {
    const perm = makePermission();
    mockQueryBuilder.getOne.mockResolvedValue(perm);

    const useCase = makeUseCase();
    await useCase.execute({ id: 1, includeDetails: true });

    expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'permission.buildings',
      'buildings',
    );
  });

  it('skips leftJoinAndSelect when includeDetails is false', async () => {
    const perm = makePermission();
    mockQueryBuilder.getOne.mockResolvedValue(perm);

    const useCase = makeUseCase();
    await useCase.execute({ id: 1, includeDetails: false });

    expect(mockQueryBuilder.leftJoinAndSelect).not.toHaveBeenCalled();
  });
});
