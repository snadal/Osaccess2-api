import { BadRequestException } from '@nestjs/common';
import { METHOD_ENTITY_TYPE_ENUM } from 'src/modules/core/methods/entities/method.entity';

import { DeleteKeyUseCase } from './delete-key.use-case';

/**
 * Unit tests for DeleteKeyUseCase.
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

function makeGetMethodUseCase(method: any) {
  return { execute: jest.fn().mockResolvedValue({ data: method }) };
}

function makeTypeUseCase(shouldFail = false) {
  return {
    execute: shouldFail
      ? jest.fn().mockRejectedValue(new Error('Remote error'))
      : jest.fn().mockResolvedValue({}),
  };
}

function makeKey(overrides: Partial<any> = {}): any {
  return {
    id: 10,
    isActive: true,
    isRecorded: true,
    methodId: 5,
    lockSlotId: 99,
    isInvalidated: false,
    invalidatedAt: null,
    deletedAt: null,
    error: undefined,
    invalidationTime: undefined,
    ...overrides,
  };
}

function makeMethod(type: METHOD_ENTITY_TYPE_ENUM): any {
  return { id: 5, type };
}

function makeUseCase(
  key: any,
  method: any,
  {
    mobileKeyFails = false,
    keycardFails = false,
    pinFails = false,
  }: {
    mobileKeyFails?: boolean;
    keycardFails?: boolean;
    pinFails?: boolean;
  } = {},
) {
  (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
  return new DeleteKeyUseCase(
    mockRequestContext,
    makeRepositoryService() as any,
    mockLogger,
    makeGetMethodUseCase(method) as any,
    makeTypeUseCase(keycardFails) as any, // deleteKeycardDataOnLockUseCase
    makeTypeUseCase(mobileKeyFails) as any, // deleteMobileKeyUseCase
    makeTypeUseCase(pinFails) as any, // deletePinCodeUseCase
  );
}

// ================================================================
// A) invokeExternalInvalidation
// ================================================================

describe('DeleteKeyUseCase.invokeExternalInvalidation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns remoteSucceeded: false immediately when key is not recorded', async () => {
    const useCase = makeUseCase(
      makeKey({ isRecorded: false }),
      makeMethod(METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );
    const key = makeKey({ isRecorded: false });
    const result = await useCase.invokeExternalInvalidation(
      key,
      METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
    );
    expect(result).toEqual({ remoteSucceeded: false });
  });

  it('calls deleteMobileKeyUseCase for MOBILE_KEY and returns remoteSucceeded: true', async () => {
    const deleteMobile = makeTypeUseCase();
    const useCase = new DeleteKeyUseCase(
      mockRequestContext,
      makeRepositoryService() as any,
      mockLogger,
      makeGetMethodUseCase(
        makeMethod(METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY),
      ) as any,
      makeTypeUseCase() as any,
      deleteMobile as any,
      makeTypeUseCase() as any,
    );

    const key = makeKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
    );

    expect(result.remoteSucceeded).toBe(true);
    expect(deleteMobile.execute).toHaveBeenCalledWith({ id: key.id });
    expect(key.invalidationTime).toBeDefined();
  });

  it('calls deleteKeycardDataOnLockUseCase for KEYCARD_DATA_ON_LOCK', async () => {
    const deleteKeycard = makeTypeUseCase();
    const useCase = new DeleteKeyUseCase(
      mockRequestContext,
      makeRepositoryService() as any,
      mockLogger,
      makeGetMethodUseCase(
        makeMethod(METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK),
      ) as any,
      deleteKeycard as any,
      makeTypeUseCase() as any,
      makeTypeUseCase() as any,
    );

    const key = makeKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      METHOD_ENTITY_TYPE_ENUM.KEYCARD_DATA_ON_LOCK,
    );

    expect(result.remoteSucceeded).toBe(true);
    expect(deleteKeycard.execute).toHaveBeenCalledWith({ id: key.id });
  });

  it('calls deletePinCodeUseCase for PIN_CODE', async () => {
    const deletePin = makeTypeUseCase();
    const useCase = new DeleteKeyUseCase(
      mockRequestContext,
      makeRepositoryService() as any,
      mockLogger,
      makeGetMethodUseCase(makeMethod(METHOD_ENTITY_TYPE_ENUM.PIN_CODE)) as any,
      makeTypeUseCase() as any,
      makeTypeUseCase() as any,
      deletePin as any,
    );

    const key = makeKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      METHOD_ENTITY_TYPE_ENUM.PIN_CODE,
    );

    expect(result.remoteSucceeded).toBe(true);
    expect(deletePin.execute).toHaveBeenCalledWith({ id: key.id });
  });

  it('returns remoteSucceeded: false with error when sub-use-case throws', async () => {
    const useCase = makeUseCase(
      makeKey(),
      makeMethod(METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY),
      { mobileKeyFails: true },
    );

    const key = makeKey();
    const result = await useCase.invokeExternalInvalidation(
      key,
      METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY,
    );

    expect(result.remoteSucceeded).toBe(false);
    expect(result.error).toBe('Remote error');
  });

  it('returns remoteSucceeded: false for unknown method type', async () => {
    const useCase = makeUseCase(
      makeKey(),
      makeMethod(METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );
    const key = makeKey();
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

describe('DeleteKeyUseCase.execute', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(undefined);
  });

  it('throws BadRequestException when key is not found', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(null);
    const useCase = makeUseCase(
      null,
      makeMethod(METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );
    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      BadRequestException,
    );
    await expect(useCase.execute({ id: 99 })).rejects.toThrow('Key not found');
  });

  it('throws BadRequestException when method is not found', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(
      makeKey(),
    );
    const useCase = new DeleteKeyUseCase(
      mockRequestContext,
      makeRepositoryService() as any,
      mockLogger,
      { execute: jest.fn().mockResolvedValue({ data: null }) } as any,
      makeTypeUseCase() as any,
      makeTypeUseCase() as any,
      makeTypeUseCase() as any,
    );
    await expect(useCase.execute({ id: 1 })).rejects.toThrow(
      'Method not found',
    );
  });

  it('soft-deletes key and marks invalidated on remote success', async () => {
    const key = makeKey();
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
    const useCase = makeUseCase(
      key,
      makeMethod(METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );

    await useCase.execute({ id: 10 });

    expect(key.isActive).toBe(false);
    expect(key.isInvalidated).toBe(true);
    expect(key.invalidatedAt).toBeInstanceOf(Date);
    expect(key.deletedAt).toBeInstanceOf(Date);
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('soft-deletes key without marking invalidated on remote failure', async () => {
    const key = makeKey();
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
    const useCase = makeUseCase(
      key,
      makeMethod(METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY),
      {
        mobileKeyFails: true,
      },
    );

    await useCase.execute({ id: 10 });

    expect(key.isActive).toBe(false);
    expect(key.isInvalidated).toBe(false);
    expect(key.error).toBe('Remote error');
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('returns success message with key and method ids', async () => {
    const key = makeKey({ id: 10, lockSlotId: 99 });
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
    const useCase = makeUseCase(
      key,
      makeMethod(METHOD_ENTITY_TYPE_ENUM.MOBILE_KEY),
    );

    const result = await useCase.execute({ id: 10 });

    expect(result.data.message).toContain('10');
    expect(result.data.message).toContain('5');
    expect(result.data.message).toContain('99');
  });
});
