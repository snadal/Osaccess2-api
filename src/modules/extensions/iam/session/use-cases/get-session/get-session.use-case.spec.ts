import { BadRequestException, NotFoundException } from '@nestjs/common';

<<<<<<< HEAD:src/modules/extensions/session-management/use-cases/session-management-get-session/session-management-get-session.use-case.spec.ts
import { SessionManagementGetSessionUseCase } from './session-management-get-session.use-case';

/**
 * Unit tests for SessionManagementGetSessionUseCase.
 *
 * Verifies:
 *  1. No authenticated user → BadRequestException
 *  2. Happy path: returns tenant + user + settings
 *  3. NotFoundException from getSettings → null (graceful degradation)
 *  4. Non-NotFoundException from getSettings → re-thrown
 */

// ---- stubs ----
=======
import { GetSessionUseCase } from './get-session.use-case';
>>>>>>> origin/feature/jr-41:src/modules/extensions/iam/session/use-cases/get-session/get-session.use-case.spec.ts

const TENANT = { id: 'demo', name: 'Demo Hotel' };
const USER = { id: 42, name: 'Alice' };
const EXT_SETTINGS = { id: 1, extension: 'HOTEL_MANAGEMENT' };

function makeRequestContext(userId?: number) {
  return {
    currentUser: userId !== undefined ? { id: userId } : undefined,
  } as any;
}

function makeGetTenantUseCase() {
  return { execute: jest.fn().mockResolvedValue({ data: TENANT }) };
}

function makeGetUserUseCase() {
  return { execute: jest.fn().mockResolvedValue({ data: USER }) };
}

<<<<<<< HEAD:src/modules/extensions/session-management/use-cases/session-management-get-session/session-management-get-session.use-case.spec.ts
function makeGetSettingsUseCase(
=======
function makeLogger() {
  return {
    warn: jest.fn(),
    error: jest.fn(),
  };
}

function makeUpdateUserLastActivity() {
  return { execute: jest.fn().mockResolvedValue(undefined) };
}

function makeGetExtensionSettingsUseCase(
>>>>>>> origin/feature/jr-41:src/modules/extensions/iam/session/use-cases/get-session/get-session.use-case.spec.ts
  outcome: 'success' | 'notFound' | 'error' = 'success',
) {
  const mock = { execute: jest.fn() };
  switch (outcome) {
    case 'success':
      mock.execute.mockResolvedValue({ data: EXT_SETTINGS });
      break;
    case 'notFound':
      mock.execute.mockRejectedValue(new NotFoundException('No settings'));
      break;
    case 'error':
      mock.execute.mockRejectedValue(new Error('DB down'));
      break;
  }
  return mock;
}

function makeUseCase(options: {
  userId?: number;
  extSettingsOutcome?: 'success' | 'notFound' | 'error';
  updateUserLastActivity?: { execute: jest.Mock };
}) {
<<<<<<< HEAD:src/modules/extensions/session-management/use-cases/session-management-get-session/session-management-get-session.use-case.spec.ts
  return new SessionManagementGetSessionUseCase(
    makeRequestContext(options.userId),
    makeGetTenantUseCase() as any,
    makeGetUserUseCase() as any,
    makeGetSettingsUseCase(
      options.extSettingsOutcome ?? 'success',
    ) as any,
  );
=======
  const updateUserLastActivity =
    options.updateUserLastActivity ?? makeUpdateUserLastActivity();

  return {
    useCase: new GetSessionUseCase(
      makeLogger() as any,
      updateUserLastActivity as any,
      makeRequestContext(options.userId),
      makeGetTenantUseCase() as any,
      makeGetUserUseCase() as any,
      makeGetExtensionSettingsUseCase(
        options.extSettingsOutcome ?? 'success',
      ) as any,
    ),
    updateUserLastActivity,
  };
>>>>>>> origin/feature/jr-41:src/modules/extensions/iam/session/use-cases/get-session/get-session.use-case.spec.ts
}

describe('GetSessionUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws BadRequestException when no authenticated user in requestContext', async () => {
    const { useCase } = makeUseCase({ userId: undefined });
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
    await expect(useCase.execute({} as any)).rejects.toThrow(
      'Authenticated user not found in request.',
    );
  });

<<<<<<< HEAD:src/modules/extensions/session-management/use-cases/session-management-get-session/session-management-get-session.use-case.spec.ts
  it('returns tenant, user, and settings on happy path', async () => {
    const useCase = makeUseCase({ userId: 42 });
=======
  it('returns tenant, user, and extensionSettings on happy path', async () => {
    const { useCase } = makeUseCase({ userId: 42 });
>>>>>>> origin/feature/jr-41:src/modules/extensions/iam/session/use-cases/get-session/get-session.use-case.spec.ts
    const result = await useCase.execute({} as any);

    expect(result.data.tenant).toBe(TENANT);
    expect(result.data.user).toBe(USER);
    expect(result.data.settings).toBe(EXT_SETTINGS);
  });

<<<<<<< HEAD:src/modules/extensions/session-management/use-cases/session-management-get-session/session-management-get-session.use-case.spec.ts
  it('returns null settings when NotFoundException is thrown', async () => {
    const useCase = makeUseCase({ userId: 42, extSettingsOutcome: 'notFound' });
=======
  it('returns null extensionSettings when NotFoundException is thrown', async () => {
    const { useCase } = makeUseCase({
      userId: 42,
      extSettingsOutcome: 'notFound',
    });
>>>>>>> origin/feature/jr-41:src/modules/extensions/iam/session/use-cases/get-session/get-session.use-case.spec.ts
    const result = await useCase.execute({} as any);

    expect(result.data.settings).toBeNull();
    expect(result.data.tenant).toBe(TENANT);
    expect(result.data.user).toBe(USER);
  });

<<<<<<< HEAD:src/modules/extensions/session-management/use-cases/session-management-get-session/session-management-get-session.use-case.spec.ts
  it('re-throws non-NotFoundException errors from getSettings', async () => {
    const useCase = makeUseCase({ userId: 42, extSettingsOutcome: 'error' });
=======
  it('re-throws non-NotFoundException errors from getExtensionSettings', async () => {
    const { useCase } = makeUseCase({
      userId: 42,
      extSettingsOutcome: 'error',
    });
>>>>>>> origin/feature/jr-41:src/modules/extensions/iam/session/use-cases/get-session/get-session.use-case.spec.ts
    await expect(useCase.execute({} as any)).rejects.toThrow('DB down');
  });

  it('fetches user with the authenticated user id from requestContext', async () => {
    const logger = makeLogger();
    const getTenantUseCase = makeGetTenantUseCase();
    const getUserUseCase = makeGetUserUseCase();
    const getSettingsUseCase = makeGetSettingsUseCase();

    const useCase = new GetSessionUseCase(
      logger as any,
      makeUpdateUserLastActivity() as any,
      makeRequestContext(99),
      getTenantUseCase as any,
      getUserUseCase as any,
      getSettingsUseCase as any,
    );

    await useCase.execute({ includeUserSensitiveFields: true } as any);

    expect(getUserUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ id: 99, includeSensitiveFields: true }),
    );
  });

  it('delegates last activity update to UpdateUserLastActivityUseCase', async () => {
    const updateUserLastActivity = makeUpdateUserLastActivity();
    const { useCase } = makeUseCase({
      userId: 42,
      updateUserLastActivity,
    });

    await useCase.execute({} as any);

    expect(updateUserLastActivity.execute).toHaveBeenCalledWith(42);
  });
});
