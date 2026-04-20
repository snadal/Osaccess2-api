import { BadRequestException } from '@nestjs/common';

import { StaffManagementListUsersUseCase } from './staff-management-list-users.use-case';

/**
 * Unit tests for StaffManagementListUsersUseCase.
 *
 * Business rules:
 *  1. Requires tenant (BadRequestException)
 *  2. Enforces STAFF_MANAGEMENT extension filter
 *  3. Default limit=30 when not provided or invalid (<= 0, -1)
 *  4. Default page=1 when not provided or invalid (<= 0)
 *  5. Default fields: ID, NAME, EMAIL, PHONE_NUMBER, IS_ACTIVE, UPDATED_AT, LAST_ACTIVITY_AT
 *  6. Default order=DESC
 *  7. Strips caller-provided extensions (always forces STAFF_MANAGEMENT)
 */

// ── helpers ───────────────────────────────────────────────────────────────────

function makeRequestContext(tenant: any = { id: 'tenant-1' }) {
  return { tenant };
}

function makeListUsersUseCase() {
  return { execute: jest.fn().mockResolvedValue({ data: [], meta: {} }) };
}

function makeUseCase(
  requestContext: any = makeRequestContext(),
  listUsersUseCase = makeListUsersUseCase(),
) {
  return new StaffManagementListUsersUseCase(
    requestContext,
    listUsersUseCase as any,
  );
}

// ── tenant validation ─────────────────────────────────────────────────────────

describe('StaffManagementListUsersUseCase — tenant validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when tenant is null', async () => {
    const useCase = makeUseCase(makeRequestContext(null));
    await expect(useCase.execute({})).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when tenant is undefined', async () => {
    const useCase = makeUseCase({ tenant: undefined } as any);
    await expect(useCase.execute({})).rejects.toThrow(BadRequestException);
  });

  it('does not throw when tenant is set', async () => {
    const useCase = makeUseCase(makeRequestContext({ id: 'tenant-1' }));
    await expect(useCase.execute({})).resolves.toBeDefined();
  });
});

// ── extension enforcement ─────────────────────────────────────────────────────

describe('StaffManagementListUsersUseCase — extension enforcement', () => {
  beforeEach(() => jest.clearAllMocks());

  it('always passes STAFF_MANAGEMENT as extension', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({});
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        extensions: expect.arrayContaining(['STAFF_MANAGEMENT']),
      }),
    );
  });

  it('strips caller-provided extensions', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({ extensions: ['HOTEL'] as any });
    const callArgs = listUsersUseCase.execute.mock.calls[0][0];
    // Only STAFF_MANAGEMENT should be in extensions
    expect(callArgs.extensions).toEqual(['STAFF_MANAGEMENT']);
  });
});

// ── pagination defaults ───────────────────────────────────────────────────────

describe('StaffManagementListUsersUseCase — pagination defaults', () => {
  beforeEach(() => jest.clearAllMocks());

  it('defaults limit to 30 when not provided', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({});
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ limit: 30 }),
    );
  });

  it('defaults limit to 30 when limit is 0', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({ limit: 0 });
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ limit: 30 }),
    );
  });

  it('defaults limit to 30 when limit is -1', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({ limit: -1 });
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ limit: 30 }),
    );
  });

  it('uses provided limit when positive', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({ limit: 50 });
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ limit: 50 }),
    );
  });

  it('defaults page to 1 when not provided', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({});
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1 }),
    );
  });

  it('defaults page to 1 when page is 0', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({ page: 0 });
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1 }),
    );
  });
});

// ── default order ─────────────────────────────────────────────────────────────

describe('StaffManagementListUsersUseCase — default order', () => {
  beforeEach(() => jest.clearAllMocks());

  it('defaults order to DESC', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({});
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ order: 'DESC' }),
    );
  });

  it('uses provided order when given', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({ order: 'ASC' as any });
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ order: 'ASC' }),
    );
  });
});

// ── default fields ────────────────────────────────────────────────────────────

describe('StaffManagementListUsersUseCase — default fields', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses lightweight default fields when no fields provided', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({});
    const callArgs = listUsersUseCase.execute.mock.calls[0][0];
    expect(callArgs.fields).toEqual(
      expect.arrayContaining([
        'id',
        'name',
        'email',
        'phoneNumber',
        'isActive',
        'updatedAt',
        'lastActivityAt',
      ]),
    );
  });

  it('uses provided fields when fields array is non-empty', async () => {
    const listUsersUseCase = makeListUsersUseCase();
    const useCase = makeUseCase(makeRequestContext(), listUsersUseCase);
    await useCase.execute({ fields: ['ID', 'NAME'] as any });
    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ fields: ['ID', 'NAME'] }),
    );
  });
});
