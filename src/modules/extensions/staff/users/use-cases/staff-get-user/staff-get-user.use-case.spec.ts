import { UnprocessableEntityException } from '@nestjs/common';
import { USER_ENTITY_INCLUDE_ENUM } from 'src/modules/core/iam/users/entities/user.entity';

import { StaffGetUserUseCase } from './staff-get-user.use-case';

/**
 * Unit tests for StaffGetUserUseCase.
 *
 * Business rules:
 *  1. Delegates to GetUserUseCase
 *  2. Throws UnprocessableEntityException if user.extension !== STAFF
 *  3. Returns response when extension matches
 */

// ── helpers ───────────────────────────────────────────────────────────────────

function makeUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Staff User',
    extension: 'STAFF',
    ...overrides,
  };
}

function makeGetUserUseCase(user: any = makeUser()) {
  return { execute: jest.fn().mockResolvedValue({ data: user }) };
}

function makeUseCase(getUserUseCase = makeGetUserUseCase()) {
  return new StaffGetUserUseCase(getUserUseCase as any);
}

// ── extension validation ──────────────────────────────────────────────────────

describe('StaffGetUserUseCase — extension validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when user is not staff management', async () => {
    const user = makeUser({ extension: 'HOTEL' });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('returns response when user extension is STAFF', async () => {
    const user = makeUser({ extension: 'STAFF' });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    const result = await useCase.execute({ id: 1 });
    expect(result).toEqual({ data: user });
  });

  it('delegates to getUserUseCase with the dto', async () => {
    const getUserUseCase = makeGetUserUseCase();
    const useCase = makeUseCase(getUserUseCase);
    await useCase.execute({ id: 1 });
    expect(getUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, includeRelations: undefined }),
    );
  });

  it('strips role from includeRelations before delegating', async () => {
    const getUserUseCase = makeGetUserUseCase();
    const useCase = makeUseCase(getUserUseCase);
    await useCase.execute({
      id: 1,
      includeRelations: [
        USER_ENTITY_INCLUDE_ENUM.ROLE,
        USER_ENTITY_INCLUDE_ENUM.ACCESS_PROFILE,
      ],
    });
    expect(getUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        includeRelations: [USER_ENTITY_INCLUDE_ENUM.ACCESS_PROFILE],
      }),
    );
  });

  it('normalizes includeRelations when provided as a query string', async () => {
    const getUserUseCase = makeGetUserUseCase();
    const useCase = makeUseCase(getUserUseCase);
    await useCase.execute({
      id: 1,
      includeRelations:
        'ownedAccessPolicies' as unknown as USER_ENTITY_INCLUDE_ENUM[],
    });
    expect(getUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        includeRelations: [USER_ENTITY_INCLUDE_ENUM.OWNED_ACCESS_POLICIES],
      }),
    );
  });
});
