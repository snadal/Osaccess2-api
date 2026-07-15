import { BadRequestException } from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import { DeleteAccessKeyUseCase } from './delete-access-key.use-case';

/**
 * Unit tests for DeleteAccessKeyUseCase.
 *
 * Two layers under test:
 *  A) invokeExternalInvalidation() — routing to type-specific sub-use-cases
 *  B) execute() — full flow: validation, load, external invalidation, soft-delete
 */

// ---- mock RepositoryUtils / ValidationUtils ----

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    getEntityByFieldName: jest.fn(),
    save: jest.fn(),
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils } from 'src/shared/common/utils';

// ---- helpers ----

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

const mockRequestContext = { currentUser: { id: 1 } } as any;

function makeRepository() {
  return { findOne: jest.fn(), metadata: { columns: [], relations: [] } };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

function makeGetAccessCredentialUseCase(accessCredential: any) {
  return { execute: jest.fn().mockResolvedValue({ data: accessCredential }) };
}

function makeTypeUseCase(shouldFail = false) {
  return {
    execute: shouldFail
      ? jest.fn().mockRejectedValue(new Error('Remote error'))
      : jest.fn().mockResolvedValue({}),
  };
}

function makeAccessKey(overrides: Partial<any> = {}): any {
  return {
    id: 10,
    isActive: true,
    isRecorded: true,
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
    accessCredentialId: 5,
    lockSlotId: 99,
    isInvalidated: false,
    invalidatedAt: null,
    deletedAt: null,
    error: undefined,
    invalidationTime: undefined,
    ...overrides,
  };
}

function makeAccessCredential(type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM): any {
  return { id: 5, type };
}

interface TypeUseCaseOverrides {
  keycardOfflineFails?: boolean;
  keycardOnlineFails?: boolean;
  mobileKeyFails?: boolean;
  pinCodeOnlineFails?: boolean;
  pinCodeOfflineFails?: boolean;
  deleteKeycardOfflineUseCase?: ReturnType<typeof makeTypeUseCase>;
  deleteKeycardOnlineUseCase?: ReturnType<typeof makeTypeUseCase>;
  deleteMobileKeyUseCase?: ReturnType<typeof makeTypeUseCase>;
  deletePinCodeOnlineUseCase?: ReturnType<typeof makeTypeUseCase>;
  deletePinCodeOfflineUseCase?: ReturnType<typeof makeTypeUseCase>;
}

function makeUseCase(
  key: any,
  accessCredential: any,
  overrides: TypeUseCaseOverrides = {},
) {
  (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
  return new DeleteAccessKeyUseCase(
    mockRequestContext,
    makeRepositoryService() as any,
    mockLogger,
    makeGetAccessCredentialUseCase(accessCredential) as any,
    (overrides.deleteKeycardOfflineUseCase ??
      makeTypeUseCase(overrides.keycardOfflineFails)) as any,
    (overrides.deleteKeycardOnlineUseCase ??
      makeTypeUseCase(overrides.keycardOnlineFails)) as any,
    (overrides.deleteMobileKeyUseCase ??
      makeTypeUseCase(overrides.mobileKeyFails)) as any,
    (overrides.deletePinCodeOnlineUseCase ??
      makeTypeUseCase(overrides.pinCodeOnlineFails)) as any,
    (overrides.deletePinCodeOfflineUseCase ??
      makeTypeUseCase(overrides.pinCodeOfflineFails)) as any,
  );
}

// ================================================================
// A) invokeExternalInvalidation
// ================================================================

describe('DeleteAccessKeyUseCase.invokeExternalInvalidation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns remoteSucceeded: false immediately when access-key is not recorded', async () => {
    const useCase = makeUseCase(
      makeAccessKey({ isRecorded: false }),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );
    const key = makeAccessKey({ isRecorded: false });
    const result = await useCase.invokeExternalInvalidation(
      key,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
    );
    expect(result).toEqual({ remoteSucceeded: false });
  });

  it('calls deleteMobileKeyUseCase for MOBILE_KEY and returns remoteSucceeded: true', async () => {
    const deleteMobile = makeTypeUseCase();
    const useCase = makeUseCase(
      makeAccessKey(),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY),
      { deleteMobileKeyUseCase: deleteMobile },
    );

    const key = makeAccessKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
    );

    expect(result.remoteSucceeded).toBe(true);
    expect(deleteMobile.execute).toHaveBeenCalledWith({ id: key.id });
    expect(key.invalidationTime).toBeDefined();
  });

  it('calls deleteKeycardOfflineUseCase for KEYCARD_OFFLINE', async () => {
    const deleteKeycardOffline = makeTypeUseCase();
    const useCase = makeUseCase(
      makeAccessKey(),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE),
      { deleteKeycardOfflineUseCase: deleteKeycardOffline },
    );

    const key = makeAccessKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    );

    expect(result.remoteSucceeded).toBe(true);
    expect(deleteKeycardOffline.execute).toHaveBeenCalledWith({ id: key.id });
  });

  it('calls deleteKeycardOnlineUseCase for KEYCARD_ONLINE', async () => {
    const deleteKeycardOnline = makeTypeUseCase();
    const useCase = makeUseCase(
      makeAccessKey(),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE),
      { deleteKeycardOnlineUseCase: deleteKeycardOnline },
    );

    const key = makeAccessKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
    );

    expect(result.remoteSucceeded).toBe(true);
    expect(deleteKeycardOnline.execute).toHaveBeenCalledWith({ id: key.id });
  });

  it('calls deletePinCodeOnlineUseCase for PIN_CODE_ONLINE', async () => {
    const deletePinOnline = makeTypeUseCase();
    const useCase = makeUseCase(
      makeAccessKey(),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE),
      { deletePinCodeOnlineUseCase: deletePinOnline },
    );

    const key = makeAccessKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
    );

    expect(result.remoteSucceeded).toBe(true);
    expect(deletePinOnline.execute).toHaveBeenCalledWith({ id: key.id });
  });

  it('calls deletePinCodeOfflineUseCase for PIN_CODE_OFFLINE', async () => {
    const deletePinOffline = makeTypeUseCase();
    const useCase = makeUseCase(
      makeAccessKey(),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE),
      { deletePinCodeOfflineUseCase: deletePinOffline },
    );

    const key = makeAccessKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
    );

    expect(result.remoteSucceeded).toBe(true);
    expect(deletePinOffline.execute).toHaveBeenCalledWith({ id: key.id });
  });

  it('routes offline-fallback keys by AccessKey.type even when credential is PIN_CODE_ONLINE', async () => {
    const deletePinOffline = makeTypeUseCase();
    const useCase = makeUseCase(
      makeAccessKey({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      }),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE),
      { deletePinCodeOfflineUseCase: deletePinOffline },
    );

    const key = makeAccessKey({
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
    });
    const result = await useCase.invokeExternalInvalidation(key, key.type);

    expect(result.remoteSucceeded).toBe(true);
    expect(deletePinOffline.execute).toHaveBeenCalledWith({ id: key.id });
  });

  it('returns remoteSucceeded: false with error when sub-use-case throws', async () => {
    const useCase = makeUseCase(
      makeAccessKey(),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY),
      { mobileKeyFails: true },
    );

    const key = makeAccessKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
    );

    expect(result.remoteSucceeded).toBe(false);
    expect(result.error).toBe('Remote error');
  });

  it('returns remoteSucceeded: false for unknown access-credential type', async () => {
    const useCase = makeUseCase(
      makeAccessKey(),
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );
    const key = makeAccessKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      'UNKNOWN' as any,
    );
    expect(result.remoteSucceeded).toBe(false);
    expect(result.error).toBeUndefined();
  });
});

// ================================================================
// B) execute
// ================================================================

describe('DeleteAccessKeyUseCase.execute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(undefined);
  });

  it('throws BadRequestException when access-key is not found', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(null);
    const useCase = makeUseCase(
      null,
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      BadRequestException,
    );
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      'AccessKey not found',
    );
  });

  it('throws BadRequestException when access-credential is not found', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(
      makeAccessKey(),
    );
    const useCase = new DeleteAccessKeyUseCase(
      mockRequestContext,
      makeRepositoryService() as any,
      mockLogger,
      { execute: jest.fn().mockResolvedValue({ data: null }) } as any,
      makeTypeUseCase() as any,
      makeTypeUseCase() as any,
      makeTypeUseCase() as any,
      makeTypeUseCase() as any,
      makeTypeUseCase() as any,
    );
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      'AccessCredential not found',
    );
  });

  it('soft-deletes access-key and marks invalidated on remote success', async () => {
    const key = makeAccessKey();
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
    const useCase = makeUseCase(
      key,
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );

    await useCase.execute({ id: 10 });

    expect(key.isActive).toBe(false);
    expect(key.isInvalidated).toBe(true);
    expect(key.invalidatedAt).toBeInstanceOf(Date);
    expect(key.deletedAt).toBeInstanceOf(Date);
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('soft-deletes access-key without marking invalidated on remote failure', async () => {
    const key = makeAccessKey();
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
    const useCase = makeUseCase(
      key,
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY),
      { mobileKeyFails: true },
    );

    await useCase.execute({ id: 10 });

    expect(key.isActive).toBe(false);
    expect(key.isInvalidated).toBe(false);
    expect(key.error).toBe('Remote error');
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('returns success message with access-key and access-credential ids', async () => {
    const key = makeAccessKey({ id: 10, lockSlotId: 99 });
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
    const useCase = makeUseCase(
      key,
      makeAccessCredential(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );

    const result = await useCase.execute({ id: 10 });

    expect(result.data.message).toContain('10');
    expect(result.data.message).toContain('5');
    expect(result.data.message).toContain('99');
  });
});
