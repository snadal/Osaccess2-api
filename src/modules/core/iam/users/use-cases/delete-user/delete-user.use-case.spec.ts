import { ForbiddenException, NotFoundException } from '@nestjs/common';

import { DeleteUserUseCase } from './delete-user.use-case';

/**
 * Unit tests for DeleteUserUseCase.
 *
 * Business rules:
 *  1. Requires id (ValidationUtils.validateRequiredFields)
 *  2. NotFoundException when user not found (after getUserUseCase call)
 *  3. ForbiddenException if user has role ROOT or ADMIN (case-insensitive)
 *  4. Soft-deletes: isActive=false, deletedAt set, role=null, accessProfile=null
 *  5. Returns success message
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    save: jest.fn().mockResolvedValue({}),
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

function makeUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    email: 'user@test.com',
    name: 'Test User',
    isActive: true,
    deletedAt: null,
    role: null,
    accessProfile: null,
    ownedAccessPolicies: [],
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

function makeGetUserUseCase(user: any = makeUser()) {
  return {
    execute: jest.fn().mockResolvedValue({ data: user }),
  };
}

function makeGetRoleUseCase(role: { name: string } | null = null) {
  return {
    execute: jest.fn().mockResolvedValue({ data: role }),
  };
}

function makeUseCase(
  getUserUseCase = makeGetUserUseCase(),
  repoService = makeRepositoryService(),
  getRoleUseCase = makeGetRoleUseCase(),
) {
  return new DeleteUserUseCase(
    repoService as any,
    mockLogger,
    getUserUseCase as any,
    getRoleUseCase as any,
  );
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('DeleteUserUseCase — id validation', () => {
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

describe('DeleteUserUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when getUserUseCase returns null user', async () => {
    const getUserUseCase = makeGetUserUseCase(null);
    const useCase = makeUseCase(getUserUseCase);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });
});

// ── root protection ───────────────────────────────────────────────────────────

describe('DeleteUserUseCase — ROOT role protection', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws ForbiddenException when user has role ROOT (uppercase)', async () => {
    const user = makeUser({ role: { name: 'ROOT' } });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('throws ForbiddenException when user has role root (lowercase)', async () => {
    const user = makeUser({ role: { name: 'root' } });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('throws ForbiddenException when user has role Root (mixed case)', async () => {
    const user = makeUser({ role: { name: 'Root' } });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('throws ForbiddenException when user has role ADMIN', async () => {
    const user = makeUser({ role: { name: 'ADMIN' } });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('throws ForbiddenException when user has role admin (lowercase)', async () => {
    const user = makeUser({ role: { name: 'admin' } });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('does NOT throw ForbiddenException for role Operator', async () => {
    const user = makeUser({ role: { name: 'Operator' } });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).resolves.toBeDefined();
  });

  it('does NOT throw ForbiddenException when role is null', async () => {
    const user = makeUser({ role: null, roleId: null });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).resolves.toBeDefined();
  });

  it('throws ForbiddenException when role relation is missing but roleId resolves to Root', async () => {
    const user = makeUser({ role: null, roleId: 99 });
    const getRoleUseCase = makeGetRoleUseCase({ name: 'Root' });
    const useCase = makeUseCase(
      makeGetUserUseCase(user),
      undefined,
      getRoleUseCase,
    );
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
    expect(getRoleUseCase.execute).toHaveBeenCalledWith({ id: 99 });
  });

  it('throws ForbiddenException when role relation is missing but roleId resolves to Admin', async () => {
    const user = makeUser({ role: null, roleId: 100 });
    const getRoleUseCase = makeGetRoleUseCase({ name: 'Admin' });
    const useCase = makeUseCase(
      makeGetUserUseCase(user),
      undefined,
      getRoleUseCase,
    );
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      ForbiddenException,
    );
  });
});

// ── soft delete ───────────────────────────────────────────────────────────────

describe('DeleteUserUseCase — soft delete', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sets isActive to false', async () => {
    const user = makeUser();
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await useCase.execute({ id: 1 });
    expect(user.isActive).toBe(false);
  });

  it('sets deletedAt to a Date', async () => {
    const user = makeUser();
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await useCase.execute({ id: 1 });
    expect(user.deletedAt).toBeInstanceOf(Date);
  });

  it('sets role to null', async () => {
    const user = makeUser({ role: { name: 'Operator' } });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await useCase.execute({ id: 1 });
    expect(user.role).toBeNull();
  });

  it('sets accessProfile to null', async () => {
    const user = makeUser({ accessProfile: { id: 5 } });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await useCase.execute({ id: 1 });
    expect(user.accessProfile).toBeNull();
  });

  it('calls RepositoryUtils.save with the user', async () => {
    const user = makeUser();
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await useCase.execute({ id: 1 });
    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({ entity: user }),
    );
  });
});

// ── response ──────────────────────────────────────────────────────────────────

describe('DeleteUserUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns success message', async () => {
    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 1 });
    expect(result).toEqual({
      data: { message: 'User deleted successfully' },
    });
  });
});
