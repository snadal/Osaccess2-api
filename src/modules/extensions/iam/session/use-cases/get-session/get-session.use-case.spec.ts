import { BadRequestException, NotFoundException } from '@nestjs/common';

import { GetSessionUseCase } from './get-session.use-case';

const TENANT = { id: 'demo', name: 'Demo Hotel' };
const USER = { id: 42, name: 'Alice' };
const EXT_SETTINGS = { id: 1, extension: 'hotel-management' };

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

  it('returns tenant, user, and extensionSettings on happy path', async () => {
    const { useCase } = makeUseCase({ userId: 42 });
    const result = await useCase.execute({} as any);

    expect(result.data.tenant).toBe(TENANT);
    expect(result.data.user).toBe(USER);
    expect(result.data.extensionSettings).toBe(EXT_SETTINGS);
  });

  it('returns null extensionSettings when NotFoundException is thrown', async () => {
    const { useCase } = makeUseCase({
      userId: 42,
      extSettingsOutcome: 'notFound',
    });
    const result = await useCase.execute({} as any);

    expect(result.data.extensionSettings).toBeNull();
    expect(result.data.tenant).toBe(TENANT);
    expect(result.data.user).toBe(USER);
  });

  it('re-throws non-NotFoundException errors from getExtensionSettings', async () => {
    const { useCase } = makeUseCase({
      userId: 42,
      extSettingsOutcome: 'error',
    });
    await expect(useCase.execute({} as any)).rejects.toThrow('DB down');
  });

  it('fetches user with the authenticated user id from requestContext', async () => {
    const logger = makeLogger();
    const getTenantUseCase = makeGetTenantUseCase();
    const getUserUseCase = makeGetUserUseCase();
    const getExtensionSettingsUseCase = makeGetExtensionSettingsUseCase();

    const useCase = new GetSessionUseCase(
      logger as any,
      makeUpdateUserLastActivity() as any,
      makeRequestContext(99),
      getTenantUseCase as any,
      getUserUseCase as any,
      getExtensionSettingsUseCase as any,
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
