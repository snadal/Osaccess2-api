import { NotFoundException } from '@nestjs/common';

import { UpdateUserUseCase } from './update-user.use-case';

/**
 * Unit tests for UpdateUserUseCase.
 *
 * Business rules:
 *  1. Requires id (ValidationUtils.validateRequiredFields)
 *  2. NotFoundException wrapping when user not found
 *  3. Returns existing user when nothing to update (only id in DTO)
 *  4. Uses 'accessProfileId' in dto pattern to detect explicit null (remove relation)
 *  5. Updates relations using relation().of().set() query builder
 *  6. Returns user without password
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    update: jest.fn(),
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
    password: 'hashed',
    accessProfile: null,
    role: null,
    accessScheduler: null,
    ...overrides,
  };
}

function makeRelationQB() {
  const setMock = jest.fn().mockResolvedValue(undefined);
  const ofMock = jest.fn().mockReturnValue({ set: setMock });
  const relationMock = jest.fn().mockReturnValue({ of: ofMock });
  return {
    createQueryBuilder: jest.fn().mockReturnValue({ relation: relationMock }),
    relation: relationMock,
    of: ofMock,
    set: setMock,
    _createQB: () => ({ relation: relationMock }),
  };
}

function makeRepository() {
  const setMock = jest.fn().mockResolvedValue(undefined);
  const ofMock = jest.fn().mockReturnValue({ set: setMock });
  const relationMock = jest.fn().mockReturnValue({ of: ofMock });
  const createQueryBuilderMock = jest
    .fn()
    .mockReturnValue({ relation: relationMock });
  return {
    createQueryBuilder: createQueryBuilderMock,
    metadata: { columns: [], relations: [] },
    _set: setMock,
    _of: ofMock,
    _relation: relationMock,
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return {
    getRepository: jest.fn().mockResolvedValue(repo),
    _repo: repo,
  };
}

function makeGetUserUseCase(users: any[]) {
  const execute = jest.fn();
  users.forEach(u => execute.mockResolvedValueOnce({ data: u }));
  return { execute };
}

function makeAccessProfileUseCase(profile: any = { data: { id: 5 } }) {
  return { execute: jest.fn().mockResolvedValue(profile) };
}

function makeRoleUseCase(role: any = { data: { id: 3 } }) {
  return { execute: jest.fn().mockResolvedValue(role) };
}

function makeAccessSchedulerUseCase(
  accessScheduler: any = { data: { id: 7 } },
) {
  return { execute: jest.fn().mockResolvedValue(accessScheduler) };
}

function makeUseCase(
  getUserUseCase: any,
  repoService = makeRepositoryService(),
  accessProfileUseCase = makeAccessProfileUseCase(),
  roleUseCase = makeRoleUseCase(),
  schedulerUseCase = makeAccessSchedulerUseCase(),
) {
  return new UpdateUserUseCase(
    repoService as any,
    mockLogger,
    getUserUseCase,
    accessProfileUseCase as any,
    roleUseCase as any,
    schedulerUseCase as any,
  );
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('UpdateUserUseCase — id validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls validateRequiredFields with id', async () => {
    const user = makeUser({ password: 'hashed' });
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([user, updatedUser]);
    const useCase = makeUseCase(getUserUseCase);
    await useCase.execute({ id: 1 });
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      id: 1,
    });
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('UpdateUserUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when getUserUseCase throws', async () => {
    const getUserUseCase = {
      execute: jest.fn().mockRejectedValue(new NotFoundException('not found')),
    };
    const useCase = makeUseCase(getUserUseCase);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('logs warning when user not found', async () => {
    const getUserUseCase = {
      execute: jest.fn().mockRejectedValue(new Error('not found')),
    };
    const useCase = makeUseCase(getUserUseCase);
    await expect(useCase.execute({ id: 99 })).rejects.toThrow();
    expect(mockLogger.warn).toHaveBeenCalled();
  });
});

// ── no-op ─────────────────────────────────────────────────────────────────────

describe('UpdateUserUseCase — no-op when nothing to update', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns existing user when empty DTO is provided (no keys)', async () => {
    // Early-return path: Object.keys(updateUserDto).length === 0
    const user = makeUser({ id: 1 });
    const getUserUseCase = makeGetUserUseCase([user]);
    const useCase = makeUseCase(getUserUseCase);
    // Pass empty DTO (id undefined but validateRequiredFields is mocked)
    const result = await useCase.execute({} as any);
    expect(result).toEqual({ data: user });
    expect(RepositoryUtils.update).not.toHaveBeenCalled();
  });
});

// ── relation removal with explicit null ───────────────────────────────────────

describe('UpdateUserUseCase — explicit null removes relation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls relation().set(null) when accessProfileId is explicitly null', async () => {
    const user = makeUser();
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([user, updatedUser]);
    const repo = makeRepository();
    const repoService = makeRepositoryService(repo);
    const useCase = makeUseCase(getUserUseCase, repoService);
    await useCase.execute({ id: 1, accessProfileId: null });
    expect(repo._set).toHaveBeenCalledWith(null);
  });

  it('calls relation().set(null) when roleId is explicitly null', async () => {
    const user = makeUser();
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([user, updatedUser]);
    const repo = makeRepository();
    const repoService = makeRepositoryService(repo);
    const useCase = makeUseCase(getUserUseCase, repoService);
    await useCase.execute({ id: 1, roleId: null });
    expect(repo._set).toHaveBeenCalledWith(null);
  });

  it('calls relation().set(null) when accessSchedulerId is explicitly null', async () => {
    const user = makeUser();
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([user, updatedUser]);
    const repo = makeRepository();
    const repoService = makeRepositoryService(repo);
    const useCase = makeUseCase(getUserUseCase, repoService);
    await useCase.execute({ id: 1, accessSchedulerId: null });
    expect(repo._set).toHaveBeenCalledWith(null);
  });
});

// ── relation set ──────────────────────────────────────────────────────────────

describe('UpdateUserUseCase — relation set when id provided', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls getAccessProfileUseCase and sets relation when accessProfileId provided', async () => {
    const user = makeUser();
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([user, updatedUser]);
    const accessProfileUseCase = makeAccessProfileUseCase({ data: { id: 5 } });
    const repo = makeRepository();
    const repoService = makeRepositoryService(repo);
    const useCase = makeUseCase(
      getUserUseCase,
      repoService,
      accessProfileUseCase,
    );
    await useCase.execute({ id: 1, accessProfileId: 5 });
    expect(accessProfileUseCase.execute).toHaveBeenCalledWith({ id: 5 });
    expect(repo._set).toHaveBeenCalledWith(5);
  });

  it('calls getRoleUseCase and sets relation when roleId provided', async () => {
    const user = makeUser();
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([user, updatedUser]);
    const roleUseCase = makeRoleUseCase({ data: { id: 3 } });
    const repo = makeRepository();
    const repoService = makeRepositoryService(repo);
    const useCase = makeUseCase(
      getUserUseCase,
      repoService,
      undefined,
      roleUseCase,
    );
    await useCase.execute({ id: 1, roleId: 3 });
    expect(roleUseCase.execute).toHaveBeenCalledWith({ id: 3 });
    expect(repo._set).toHaveBeenCalledWith(3);
  });
});

// ── password removal from response ───────────────────────────────────────────

describe('UpdateUserUseCase — password removed from response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('deletes password from updated user before returning', async () => {
    const user = makeUser();
    const updatedUser = makeUser({ password: 'hashed-pw' });
    const getUserUseCase = makeGetUserUseCase([user, updatedUser]);
    const useCase = makeUseCase(getUserUseCase);
    const result = await useCase.execute({ id: 1, name: 'New Name' });
    expect((result.data as any).password).toBeUndefined();
  });
});
