/**
 * Unit tests for SessionManagementGetSessionUseCase.
 *
 * Verifies:
 *  1. No authenticated user → BadRequestException
 *  2. Happy path: returns tenant + user + settings
 *  3. NotFoundException from getSettings → null (graceful degradation)
 *  4. Non-NotFoundException from getSettings → re-thrown
 */

import { BadRequestException, NotFoundException } from '@nestjs/common';

import { GetSessionUseCase } from './get-session.use-case';

// ── helpers ──────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeRequestContext(currentUser: any = { id: 1 }) {
  return { currentUser } as any;
}

function makeUpdateUserLastActivityUseCase(impl?: jest.Mock) {
  return {
    execute: impl ?? jest.fn().mockResolvedValue(undefined),
  } as any;
}

function makeGetTenantUseCase(tenant: any = { id: 10, name: 'Acme' }) {
  return {
    execute: jest.fn().mockResolvedValue({ data: tenant }),
  } as any;
}

function makeGetUserUseCase(user: any = { id: 1, email: 'u@test.com' }) {
  return {
    execute: jest.fn().mockResolvedValue({ data: user }),
  } as any;
}

function makeGetSettingsUseCase(
  settings: any = { id: 100, allowCheckIn: true },
) {
  return {
    execute: jest.fn().mockResolvedValue({ data: settings }),
  } as any;
}

function makeGetRoleUseCase(
  role: any = { id: 1, name: 'Root', rights: ['*'] },
) {
  return {
    execute: jest.fn().mockResolvedValue({ data: role }),
  } as any;
}

function makeUseCase(overrides: Partial<any> = {}) {
  const deps = {
    logger: mockLogger,
    updateUserLastActivity: makeUpdateUserLastActivityUseCase(),
    requestContext: makeRequestContext(),
    getTenant: makeGetTenantUseCase(),
    getUser: makeGetUserUseCase(),
    getRole: makeGetRoleUseCase(),
    getSettings: makeGetSettingsUseCase(),
    ...overrides,
  };

  const useCase = new GetSessionUseCase(
    deps.logger,
    deps.updateUserLastActivity,
    deps.requestContext,
    deps.getTenant,
    deps.getUser,
    deps.getRole,
    deps.getSettings,
  );

  return { useCase, deps };
}

// ── authentication ───────────────────────────────────────────────────────────

describe('GetSessionUseCase — authentication', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when there is no authenticated user', async () => {
    const { useCase } = makeUseCase({
      requestContext: { currentUser: undefined } as any,
    });
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException when the authenticated user has no id', async () => {
    const { useCase } = makeUseCase({
      requestContext: makeRequestContext({}),
    });
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── happy path ───────────────────────────────────────────────────────────────

describe('GetSessionUseCase — happy path', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns { data: { tenant, settings, user } }', async () => {
    const tenant = { id: 10, name: 'Acme' };
    const user = { id: 1, email: 'u@test.com' };
    const settings = { id: 100, allowCheckIn: true };

    const { useCase } = makeUseCase({
      getTenant: makeGetTenantUseCase(tenant),
      getUser: makeGetUserUseCase(user),
      getSettings: makeGetSettingsUseCase(settings),
    });

    const result = await useCase.execute({} as any);

    expect(result).toEqual({ data: { tenant, user, settings } });
  });

  it('updates user last activity with the current user id', async () => {
    const update = makeUpdateUserLastActivityUseCase();
    const { useCase } = makeUseCase({
      requestContext: makeRequestContext({ id: 42 }),
      updateUserLastActivity: update,
    });

    await useCase.execute({} as any);

    expect(update.execute).toHaveBeenCalledWith(42);
  });

  it('does not fail when updateUserLastActivity throws (graceful degradation)', async () => {
    const update = makeUpdateUserLastActivityUseCase(
      jest.fn().mockRejectedValue(new Error('db down')),
    );
    const { useCase } = makeUseCase({ updateUserLastActivity: update });

    await expect(useCase.execute({} as any)).resolves.toBeDefined();
    expect(mockLogger.warn).toHaveBeenCalled();
  });

  it('forwards includeTenantSensitiveData to getTenantUseCase', async () => {
    const getTenant = makeGetTenantUseCase();
    const { useCase } = makeUseCase({ getTenant });

    await useCase.execute({ includeTenantSensitiveData: true } as any);

    expect(getTenant.execute).toHaveBeenCalledWith(
      expect.objectContaining({ includeSensitiveData: true }),
    );
  });

  it('defaults includeSensitiveData to false when dto omits it', async () => {
    const getTenant = makeGetTenantUseCase();
    const { useCase } = makeUseCase({ getTenant });

    await useCase.execute({} as any);

    expect(getTenant.execute).toHaveBeenCalledWith(
      expect.objectContaining({ includeSensitiveData: false }),
    );
  });

  it('forwards includeUserSensitiveFields to getUserUseCase', async () => {
    const getUser = makeGetUserUseCase();
    const { useCase } = makeUseCase({
      requestContext: makeRequestContext({ id: 7 }),
      getUser,
    });

    await useCase.execute({ includeUserSensitiveFields: true } as any);

    expect(getUser.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 7, includeSensitiveFields: true }),
    );
  });

  it('defaults includeSensitiveFields to false when dto omits it', async () => {
    const getUser = makeGetUserUseCase();
    const { useCase } = makeUseCase({ getUser });

    await useCase.execute({} as any);

    expect(getUser.execute).toHaveBeenCalledWith(
      expect.objectContaining({ includeSensitiveFields: false }),
    );
  });
});

// ── settings: graceful degradation ───────────────────────────────────────────

describe('GetSessionUseCase — settings', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns settings=null when getSettingsUseCase throws NotFoundException', async () => {
    const getSettings = {
      execute: jest
        .fn()
        .mockRejectedValue(new NotFoundException('no settings')),
    } as any;

    const { useCase } = makeUseCase({ getSettings });

    const result = await useCase.execute({} as any);

    expect(result.data.settings).toBeNull();
  });

  it('loads role by roleId when getUser returns user without role relation', async () => {
    const role = { id: 1, name: 'Root', rights: ['*'] };
    const getUser = makeGetUserUseCase({
      id: 1,
      email: 'root@test.com',
      roleId: 1,
    });
    const getRole = makeGetRoleUseCase(role);
    const { useCase } = makeUseCase({ getUser, getRole });

    const result = await useCase.execute({} as any);

    expect(getRole.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, includeDeleted: false }),
    );
    expect(result.data.user.role).toEqual(role);
  });

  it('re-throws non-NotFoundException errors from getSettingsUseCase', async () => {
    const boom = new Error('unexpected failure');
    const getSettings = {
      execute: jest.fn().mockRejectedValue(boom),
    } as any;

    const { useCase } = makeUseCase({ getSettings });

    await expect(useCase.execute({} as any)).rejects.toThrow(
      'unexpected failure',
    );
  });
});
