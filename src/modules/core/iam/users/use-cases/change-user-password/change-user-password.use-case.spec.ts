import { NotFoundException, UnauthorizedException } from '@nestjs/common';

import { ChangeUserPasswordUseCase } from './change-user-password.use-case';

/**
 * Unit tests for ChangeUserPasswordUseCase.
 *
 * Business rules:
 *  1. Requires id AND newPassword (ValidationUtils.validateRequiredFields)
 *  2. NotFoundException wrapping when getUserUseCase throws
 *  3. If user already has a password:
 *     - currentPassword is required (UnauthorizedException)
 *     - currentPassword must match (UnauthorizedException)
 *     - newPassword must differ from current (UnauthorizedException)
 *  4. If user has no password: allows setting without currentPassword
 *  5. Hashes new password with bcrypt (10 rounds)
 *  6. Returns updated user without password
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('bcrypt', () => ({
  compare: jest.fn(),
  hash: jest.fn().mockResolvedValue('hashed-new-password'),
}));

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    update: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
  buildListResponse: jest.fn(),
}));

import * as bcrypt from 'bcrypt';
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
    password: null,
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

function makeGetUserUseCase(users: any[]) {
  const execute = jest.fn();
  users.forEach(user => {
    execute.mockResolvedValueOnce({ data: user });
  });
  return { execute };
}

function makeUseCase(
  getUserUseCase: any = makeGetUserUseCase([makeUser()]),
  repoService = makeRepositoryService(),
) {
  return new ChangeUserPasswordUseCase(
    repoService as any,
    mockLogger,
    getUserUseCase,
  );
}

// ── id/newPassword validation ─────────────────────────────────────────────────

describe('ChangeUserPasswordUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls validateRequiredFields with id and newPassword', async () => {
    const userWithNoPassword = makeUser({ password: null });
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([
      userWithNoPassword,
      updatedUser,
    ]);
    const useCase = makeUseCase(getUserUseCase);
    await useCase.execute({ id: 1, newPassword: 'NewP@ss!' });
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      id: 1,
      newPassword: 'NewP@ss!',
    });
  });
});

// ── not found ─────────────────────────────────────────────────────────────────

describe('ChangeUserPasswordUseCase — not found', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when getUserUseCase throws', async () => {
    const getUserUseCase = {
      execute: jest
        .fn()
        .mockRejectedValue(new NotFoundException('User not found')),
    };
    const useCase = makeUseCase(getUserUseCase);
    await expect(
      useCase.execute({ id: 99, newPassword: 'pass' }),
    ).rejects.toThrow(NotFoundException);
  });

  it('logs warning when user not found', async () => {
    const getUserUseCase = {
      execute: jest.fn().mockRejectedValue(new Error('not found')),
    };
    const useCase = makeUseCase(getUserUseCase);
    await expect(
      useCase.execute({ id: 99, newPassword: 'pass' }),
    ).rejects.toThrow();
    expect(mockLogger.warn).toHaveBeenCalled();
  });
});

// ── existing password validation ──────────────────────────────────────────────

describe('ChangeUserPasswordUseCase — existing password validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnauthorizedException when user has password and currentPassword is missing', async () => {
    const getUserUseCase = makeGetUserUseCase([
      makeUser({ password: 'hashed' }),
    ]);
    const useCase = makeUseCase(getUserUseCase);
    await expect(
      useCase.execute({ id: 1, newPassword: 'NewP@ss!' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when currentPassword does not match', async () => {
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);
    const getUserUseCase = makeGetUserUseCase([
      makeUser({ password: 'hashed' }),
    ]);
    const useCase = makeUseCase(getUserUseCase);
    await expect(
      useCase.execute({
        id: 1,
        currentPassword: 'wrongpass',
        newPassword: 'NewP@ss!',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when newPassword is same as current', async () => {
    // First compare (currentPassword check) returns true, second (same password check) returns true
    (bcrypt.compare as jest.Mock)
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(true);
    const getUserUseCase = makeGetUserUseCase([
      makeUser({ password: 'hashed' }),
    ]);
    const useCase = makeUseCase(getUserUseCase);
    await expect(
      useCase.execute({
        id: 1,
        currentPassword: 'currentpass',
        newPassword: 'currentpass',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});

// ── no existing password ──────────────────────────────────────────────────────

describe('ChangeUserPasswordUseCase — no existing password', () => {
  beforeEach(() => jest.clearAllMocks());

  it('allows setting password without currentPassword when user has no password', async () => {
    const userWithNoPassword = makeUser({ password: null });
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([
      userWithNoPassword,
      updatedUser,
    ]);
    const useCase = makeUseCase(getUserUseCase);
    await expect(
      useCase.execute({ id: 1, newPassword: 'NewP@ss!' }),
    ).resolves.toBeDefined();
  });
});

// ── hashing and update ────────────────────────────────────────────────────────

describe('ChangeUserPasswordUseCase — hashing and update', () => {
  beforeEach(() => jest.clearAllMocks());

  it('hashes new password with bcrypt (10 rounds)', async () => {
    const userWithNoPassword = makeUser({ password: null });
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([
      userWithNoPassword,
      updatedUser,
    ]);
    const useCase = makeUseCase(getUserUseCase);
    await useCase.execute({ id: 1, newPassword: 'NewP@ss!' });
    expect(bcrypt.hash).toHaveBeenCalledWith('NewP@ss!', 10);
  });

  it('calls RepositoryUtils.update with hashed password', async () => {
    const userWithNoPassword = makeUser({ password: null });
    const updatedUser = makeUser({ password: null });
    const getUserUseCase = makeGetUserUseCase([
      userWithNoPassword,
      updatedUser,
    ]);
    const useCase = makeUseCase(getUserUseCase);
    await useCase.execute({ id: 1, newPassword: 'NewP@ss!' });
    expect(RepositoryUtils.update).toHaveBeenCalledWith(
      expect.objectContaining({
        partialEntity: expect.objectContaining({
          password: 'hashed-new-password',
        }),
      }),
    );
  });

  it('returns updated user from second getUserUseCase call', async () => {
    const userWithNoPassword = makeUser({ id: 1, password: null });
    const updatedUser = makeUser({ id: 1, name: 'Updated', password: null });
    const getUserUseCase = makeGetUserUseCase([
      userWithNoPassword,
      updatedUser,
    ]);
    const useCase = makeUseCase(getUserUseCase);
    const result = await useCase.execute({ id: 1, newPassword: 'NewP@ss!' });
    expect(result.data).toEqual(updatedUser);
  });
});
