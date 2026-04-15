import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { StaffManagementDeleteUserUseCase } from './staff-management-delete-user.use-case';

/**
 * Unit tests for StaffManagementDeleteUserUseCase.
 *
 * Business rules:
 *  1. Requires id (BadRequestException)
 *  2. Throws UnprocessableEntityException if user.extension !== STAFF_MANAGEMENT
 *  3. Delegates to DeleteUserUseCase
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

function makeDeleteUserUseCase() {
  return {
    execute: jest
      .fn()
      .mockResolvedValue({ data: { message: 'User deleted successfully' } }),
  };
}

function makeUseCase(
  getUserUseCase = makeGetUserUseCase(),
  deleteUserUseCase = makeDeleteUserUseCase(),
) {
  return new StaffManagementDeleteUserUseCase(
    getUserUseCase as any,
    deleteUserUseCase as any,
  );
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('StaffManagementDeleteUserUseCase — id validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when id is not provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException when id is null', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({ id: null } as any)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── extension validation ──────────────────────────────────────────────────────

describe('StaffManagementDeleteUserUseCase — extension validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when user is not staff management', async () => {
    const user = makeUser({ extension: 'HOTEL' });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('delegates to deleteUserUseCase when user is STAFF_MANAGEMENT', async () => {
    const deleteUserUseCase = makeDeleteUserUseCase();
    const useCase = makeUseCase(makeGetUserUseCase(), deleteUserUseCase);
    await useCase.execute({ id: 1 });
    expect(deleteUserUseCase.execute).toHaveBeenCalledWith({ id: 1 });
  });

  it('returns result from deleteUserUseCase', async () => {
    const deleteResult = { data: { message: 'User deleted successfully' } };
    const deleteUserUseCase = {
      execute: jest.fn().mockResolvedValue(deleteResult),
    };
    const useCase = makeUseCase(makeGetUserUseCase(), deleteUserUseCase as any);
    const result = await useCase.execute({ id: 1 });
    expect(result).toEqual(deleteResult);
  });
});
