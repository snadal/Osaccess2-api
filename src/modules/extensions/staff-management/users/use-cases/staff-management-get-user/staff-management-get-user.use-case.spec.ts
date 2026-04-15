import { UnprocessableEntityException } from '@nestjs/common';

import { StaffManagementGetUserUseCase } from './staff-management-get-user.use-case';

/**
 * Unit tests for StaffManagementGetUserUseCase.
 *
 * Business rules:
 *  1. Delegates to GetUserUseCase
 *  2. Throws UnprocessableEntityException if user.extension !== STAFF_MANAGEMENT
 *  3. Returns response when extension matches
 */

// ── helpers ───────────────────────────────────────────────────────────────────

function makeUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    name: 'Staff User',
    extension: 'STAFF_MANAGEMENT',
    ...overrides,
  };
}

function makeGetUserUseCase(user: any = makeUser()) {
  return { execute: jest.fn().mockResolvedValue({ data: user }) };
}

function makeUseCase(getUserUseCase = makeGetUserUseCase()) {
  return new StaffManagementGetUserUseCase(getUserUseCase as any);
}

// ── extension validation ──────────────────────────────────────────────────────

describe('StaffManagementGetUserUseCase — extension validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when user is not staff management', async () => {
    const user = makeUser({ extension: 'HOTEL' });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('returns response when user extension is STAFF_MANAGEMENT', async () => {
    const user = makeUser({ extension: 'STAFF_MANAGEMENT' });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    const result = await useCase.execute({ id: 1 });
    expect(result).toEqual({ data: user });
  });

  it('delegates to getUserUseCase with the dto', async () => {
    const getUserUseCase = makeGetUserUseCase();
    const useCase = makeUseCase(getUserUseCase);
    await useCase.execute({ id: 1 });
    expect(getUserUseCase.execute).toHaveBeenCalledWith({ id: 1 });
  });
});
