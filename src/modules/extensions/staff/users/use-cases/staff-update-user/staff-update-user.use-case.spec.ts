import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { StaffUpdateUserUseCase } from './staff-update-user.use-case';

/**
 * Unit tests for StaffUpdateUserUseCase.
 *
 * Business rules:
 *  1. Requires id (BadRequestException)
 *  2. Validates user belongs to STAFF extension
 *  3. Strips extension field from DTO before delegating to UpdateUserUseCase
 *  4. Delegates to UpdateUserUseCase with the rest of the DTO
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

function makeUpdateUserUseCase(user: any = makeUser()) {
  return { execute: jest.fn().mockResolvedValue({ data: user }) };
}

function makeEnsureStaffUserAccessPolicyService(
  accessPolicy: any = { id: 10, type: 'INDIVIDUAL' },
) {
  return {
    ensureForUser: jest.fn().mockResolvedValue(accessPolicy),
  };
}

function makeUseCase(
  getUserUseCase = makeGetUserUseCase(),
  updateUserUseCase = makeUpdateUserUseCase(),
  ensureStaffUserAccessPolicyService = makeEnsureStaffUserAccessPolicyService(),
) {
  return new StaffUpdateUserUseCase(
    getUserUseCase as any,
    updateUserUseCase as any,
    { getRepository: jest.fn() } as any,
    { currentUser: { id: 1 }, tenant: { name: 'Hotel' } } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    {
      execute: jest
        .fn()
        .mockResolvedValue({ data: { preferredLanguage: 'ENGLISH' } }),
    } as any,
    { error: jest.fn(), info: jest.fn(), warn: jest.fn() } as any,
    ensureStaffUserAccessPolicyService as any,
  );
}

// ── id validation ─────────────────────────────────────────────────────────────

describe('StaffUpdateUserUseCase — id validation', () => {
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

describe('StaffUpdateUserUseCase — extension validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when user is not STAFF', async () => {
    const user = makeUser({ extension: 'HOTEL' });
    const useCase = makeUseCase(makeGetUserUseCase(user));
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});

// ── delegation ────────────────────────────────────────────────────────────────

describe('StaffUpdateUserUseCase — delegation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('strips extension from DTO before delegating to updateUserUseCase', async () => {
    const updateUserUseCase = makeUpdateUserUseCase();
    const useCase = makeUseCase(makeGetUserUseCase(), updateUserUseCase);
    await useCase.execute({
      id: 1,
      name: 'New Name',
      extension: 'STAFF',
    } as any);
    expect(updateUserUseCase.execute).toHaveBeenCalledWith(
      expect.not.objectContaining({
        extension: expect.anything(),
        password: expect.anything(),
      }),
    );
  });

  it('delegates with id and other DTO fields (without extension)', async () => {
    const updateUserUseCase = makeUpdateUserUseCase();
    const useCase = makeUseCase(makeGetUserUseCase(), updateUserUseCase);
    await useCase.execute({
      id: 1,
      name: 'New Name',
      extension: 'STAFF',
    } as any);
    expect(updateUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, name: 'New Name' }),
    );
  });

  it('returns updated user with ensured access policy attached', async () => {
    const updatedUser = makeUser({ name: 'New Name' });
    const updateUserUseCase = {
      execute: jest.fn().mockResolvedValue({ data: updatedUser }),
    };
    const ensureStaffUserAccessPolicyService =
      makeEnsureStaffUserAccessPolicyService({
        id: 10,
        type: 'INDIVIDUAL',
      });
    const useCase = makeUseCase(
      makeGetUserUseCase(),
      updateUserUseCase as any,
      ensureStaffUserAccessPolicyService,
    );
    const result = await useCase.execute({ id: 1, name: 'New Name' });
    expect(
      ensureStaffUserAccessPolicyService.ensureForUser,
    ).toHaveBeenCalledWith(updatedUser);
    expect(result).toEqual({
      data: {
        ...updatedUser,
        ownedAccessPolicies: [{ id: 10, type: 'INDIVIDUAL' }],
      },
    });
  });
});
