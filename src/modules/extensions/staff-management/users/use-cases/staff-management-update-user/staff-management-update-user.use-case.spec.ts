import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { StaffManagementUpdateUserUseCase } from './staff-management-update-user.use-case';

/**
 * Unit tests for StaffManagementUpdateUserUseCase.
 *
 * Business rules:
 *  1. Requires id (BadRequestException)
 *  2. Validates user belongs to STAFF_MANAGEMENT extension
 *  3. Strips extension field from DTO before delegating to UpdateUserUseCase
 *  4. Delegates to UpdateUserUseCase with the rest of the DTO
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

function makeUpdateUserUseCase(user: any = makeUser()) {
  return { execute: jest.fn().mockResolvedValue({ data: user }) };
}

function makeUseCase(
  getUserUseCase = makeGetUserUseCase(),
  updateUserUseCase = makeUpdateUserUseCase(),
) {
  return new StaffManagementUpdateUserUseCase(
    getUserUseCase as any,
    updateUserUseCase as any,
  );
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('StaffManagementUpdateUserUseCase — id validation', () => {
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

describe('StaffManagementUpdateUserUseCase — extension validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when user is not STAFF_MANAGEMENT', async () => {
    const user = makeUser({ extension: 'HOTEL' });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});

// ── delegation ────────────────────────────────────────────────────────────────

describe('StaffManagementUpdateUserUseCase — delegation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('strips extension from DTO before delegating to updateUserUseCase', async () => {
    const updateUserUseCase = makeUpdateUserUseCase();
    const useCase = makeUseCase(makeGetUserUseCase(), updateUserUseCase);
    await useCase.execute({
      id: 1,
      name: 'New Name',
      extension: 'STAFF_MANAGEMENT',
    } as any);
    expect(updateUserUseCase.execute).toHaveBeenCalledWith(
      expect.not.objectContaining({ extension: expect.anything() }),
    );
  });

  it('delegates with id and other DTO fields (without extension)', async () => {
    const updateUserUseCase = makeUpdateUserUseCase();
    const useCase = makeUseCase(makeGetUserUseCase(), updateUserUseCase);
    await useCase.execute({
      id: 1,
      name: 'New Name',
      extension: 'STAFF_MANAGEMENT',
    } as any);
    expect(updateUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, name: 'New Name' }),
    );
  });

  it('returns result from updateUserUseCase', async () => {
    const updatedUser = makeUser({ name: 'New Name' });
    const updateUserUseCase = {
      execute: jest.fn().mockResolvedValue({ data: updatedUser }),
    };
    const useCase = makeUseCase(makeGetUserUseCase(), updateUserUseCase as any);
    const result = await useCase.execute({ id: 1, name: 'New Name' });
    expect(result).toEqual({ data: updatedUser });
  });
});
