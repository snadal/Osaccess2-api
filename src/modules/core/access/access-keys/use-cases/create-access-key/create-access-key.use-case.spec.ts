import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import { CreateAccessKeyUseCase } from './create-access-key.use-case';

/**
 * Unit tests for CreateAccessKeyUseCase.
 *
 * Business rules under test:
 *  1. Input validation (missing required fields)
 *  2. Invalid accessCredentialId → BadRequestException
 *  3. Invalid lockSlotId → BadRequestException
 *  4. Inactive credential or policy → BadRequestException
 *  5. Inactive lockSlot → BadRequestException
 *  6. Inactive or externalId-less lock → BadRequestException
 *  7. Switch per credential type: KEYCARD_ON_CARD, KEYCARD_ON_LOCK, MOBILE, PIN_CODE
 *  8. PIN_CODE: saves value before Omnilock; marks isFailed without throwing when Omnilock fails
 *  9. Unknown type → BadRequestException
 * 10. raw field removed from response
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    save: jest.fn(),
    applyActiveFilter: jest.fn(),
    applyRelations: jest.fn(),
    applyFieldSelection: jest.fn(),
    getEntityByFieldName: jest.fn(),
    checkConflictByFieldName: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeAccessCredential(
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  overrides: Partial<any> = {},
): any {
  return {
    id: 10,
    isActive: true,
    type,
    validFrom: new Date('2025-01-01'),
    validTo: new Date('2026-01-01'),
    extension: null,
    accessPolicy: { id: 1, isActive: true, ownerId: 99 },
    ...overrides,
  };
}

function makeLockSlot(overrides: Partial<any> = {}): any {
  return {
    id: 20,
    isActive: true,
    lock: { id: 30, isActive: true, externalId: 'ext-123' },
    ...overrides,
  };
}

function makeSavedKey(id = 1): any {
  return {
    id,
    raw: 'raw-data',
    isRecorded: false,
    isFailed: false,
  };
}

function makeRepositoryService(savedKey = makeSavedKey()) {
  const repo = {
    create: jest.fn().mockReturnValue({ ...savedKey }),
    metadata: { columns: [], relations: [] },
  };
  return {
    service: { getRepository: jest.fn().mockResolvedValue(repo) },
    repo,
  };
}

function makeUseCase({
  credential = makeAccessCredential(
    ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
  ),
  lockSlot = makeLockSlot(),
  savedKey = makeSavedKey(),
  keycardOnCardResponse = { data: { upkeyList: [] } },
  keycardOnLockResponse = { data: { cardId: 55 } },
  mobileResponse = {
    data: { keyId: 'key-99', lockData: 'ldata', keyboardPwdId: null },
  },
  pinCodeResponse = { data: { keyboardPwdId: 77 } },
  getCredentialShouldThrow = false,
  getLockSlotShouldThrow = false,
  requestUser = { id: 1 },
}: {
  credential?: any;
  lockSlot?: any;
  savedKey?: any;
  keycardOnCardResponse?: any;
  keycardOnLockResponse?: any;
  mobileResponse?: any;
  pinCodeResponse?: any;
  getCredentialShouldThrow?: boolean;
  getLockSlotShouldThrow?: boolean;
  requestUser?: any;
} = {}) {
  const { service: repositoryService, repo } = makeRepositoryService(savedKey);

  const getAccessCredentialUseCase = {
    execute: getCredentialShouldThrow
      ? jest.fn().mockRejectedValue(new Error('not found'))
      : jest.fn().mockResolvedValue({ data: credential }),
  };

  const getLockSlotUseCase = {
    execute: getLockSlotShouldThrow
      ? jest.fn().mockRejectedValue(new Error('not found'))
      : jest.fn().mockResolvedValue({ data: lockSlot }),
  };

  const createAccessKeycardDataOnCardUseCase = {
    execute: jest.fn().mockResolvedValue(keycardOnCardResponse),
  };

  const createAccessKeycardDataOnLockUseCase = {
    execute: jest.fn().mockResolvedValue(keycardOnLockResponse),
  };

  const createMobileAccessKeyUseCase = {
    execute: jest.fn().mockResolvedValue(mobileResponse),
  };

  const createPinCodeUseCase = {
    execute: jest.fn().mockResolvedValue(pinCodeResponse),
  };

  const requestContext = { currentUser: requestUser } as any;

  const useCase = new CreateAccessKeyUseCase(
    requestContext,
    repositoryService as any,
    mockLogger,
    getAccessCredentialUseCase as any,
    getLockSlotUseCase as any,
    createAccessKeycardDataOnCardUseCase as any,
    createAccessKeycardDataOnLockUseCase as any,
    createMobileAccessKeyUseCase as any,
    createPinCodeUseCase as any,
  );

  return {
    useCase,
    repo,
    getAccessCredentialUseCase,
    getLockSlotUseCase,
    createAccessKeycardDataOnCardUseCase,
    createAccessKeycardDataOnLockUseCase,
    createMobileAccessKeyUseCase,
    createPinCodeUseCase,
  };
}

const BASE_DTO = { accessCredentialId: 10, lockSlotId: 20 };

// ── input validation ──────────────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('calls ValidationUtils.validateRequiredFields with accessCredentialId and lockSlotId', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new BadRequestException('required');
    });
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      accessCredentialId: undefined,
      lockSlotId: undefined,
    });
  });
});

// ── relations loading ─────────────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — relations loading', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when getAccessCredential fails', async () => {
    const { useCase } = makeUseCase({ getCredentialShouldThrow: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException when getLockSlot fails', async () => {
    const { useCase } = makeUseCase({ getLockSlotShouldThrow: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── entity validations ────────────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — entity validations', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when accessCredential is inactive', async () => {
    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
        { isActive: false },
      ),
    });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws when accessPolicy is inactive', async () => {
    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
        { accessPolicy: { id: 1, isActive: false, ownerId: 99 } },
      ),
    });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws when lockSlot is inactive', async () => {
    const { useCase } = makeUseCase({
      lockSlot: makeLockSlot({ isActive: false }),
    });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws when lock is inactive', async () => {
    const { useCase } = makeUseCase({
      lockSlot: makeLockSlot({ lock: { isActive: false, externalId: 'ext' } }),
    });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws when lock has no externalId', async () => {
    const { useCase } = makeUseCase({
      lockSlot: makeLockSlot({ lock: { isActive: true, externalId: null } }),
    });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── switch: ACCESS_KEYCARD_DATA_ON_CARD ───────────────────────────────────────

describe('CreateAccessKeyUseCase — KEYCARD_DATA_ON_CARD', () => {
  beforeEach(() => jest.clearAllMocks());

  it('delegates to createAccessKeycardDataOnCardUseCase', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ ...savedKey });

    const { useCase, createAccessKeycardDataOnCardUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
      ),
      savedKey,
    });

    await useCase.execute(BASE_DTO);

    expect(createAccessKeycardDataOnCardUseCase.execute).toHaveBeenCalledWith({
      accessCredentialId: 10,
      lockSlotId: 20,
    });
  });

  it('reuses credential-wide UPSM value when provided', async () => {
    const upsmPayload = JSON.stringify({
      useACR: '1',
      cHotel: null,
      hotelInfo: 'hotel',
      upkeySectors: 'sectors',
      icKey: 'ic-key',
      signature: 'sig',
      upkeyList: [{ list: [{ mac: 'AA' }, { mac: 'BB' }] }],
    });
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ ...savedKey });

    const { useCase, createAccessKeycardDataOnCardUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
      ),
      savedKey,
    });

    await useCase.execute({ ...BASE_DTO, value: upsmPayload });

    expect(createAccessKeycardDataOnCardUseCase.execute).not.toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({
          value: upsmPayload,
          isRecorded: false,
        }),
      }),
    );
  });

  it('throws BadRequestException when keycard-on-card creation fails', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase, createAccessKeycardDataOnCardUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_CARD,
      ),
    });
    createAccessKeycardDataOnCardUseCase.execute.mockRejectedValueOnce(
      new Error('crypto fail'),
    );

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── switch: ACCESS_KEYCARD_DATA_ON_LOCK ───────────────────────────────────────

describe('CreateAccessKeyUseCase — KEYCARD_DATA_ON_LOCK', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when no card number (value) is provided', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK,
      ),
    });

    await expect(
      useCase.execute({ ...BASE_DTO, value: undefined }),
    ).rejects.toThrow(BadRequestException);
  });

  it('delegates to createAccessKeycardDataOnLockUseCase with the card number', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase, createAccessKeycardDataOnLockUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.ACCESS_KEYCARD_DATA_ON_LOCK,
      ),
    });

    await useCase.execute({ ...BASE_DTO, value: 'CARD-001' });

    expect(createAccessKeycardDataOnLockUseCase.execute).toHaveBeenCalledWith({
      accessCredentialId: 10,
      lockSlotId: 20,
      cardNumber: 'CARD-001',
    });
  });
});

// ── switch: MOBILE_ACCESS_KEY ─────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — MOBILE_ACCESS_KEY', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when accessPolicy.ownerId is missing', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
        { accessPolicy: { id: 1, isActive: true, ownerId: null } },
      ),
    });

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('delegates to createMobileAccessKeyUseCase with ownerId', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase, createMobileAccessKeyUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
        { accessPolicy: { id: 1, isActive: true, ownerId: 42 } },
      ),
    });

    await useCase.execute(BASE_DTO);

    expect(createMobileAccessKeyUseCase.execute).toHaveBeenCalledWith({
      accessCredentialId: 10,
      lockSlotId: 20,
      userId: 42,
    });
  });
});

// ── switch: PIN_CODE ──────────────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — PIN_CODE', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses the provided value as pin code when given', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createPinCodeUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
      ),
    });

    await useCase.execute({ ...BASE_DTO, value: '1234' });

    expect(createPinCodeUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ pinCode: 1234 }),
    );
  });

  it('generates a random 4-digit pin when no value is provided', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createPinCodeUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
      ),
    });

    await useCase.execute(BASE_DTO);

    const { pinCode } = createPinCodeUseCase.execute.mock.calls[0][0];
    expect(pinCode).toBeGreaterThanOrEqual(1000);
    expect(pinCode).toBeLessThanOrEqual(9999);
  });

  it('marks isFailed without throwing when Omnilock PIN creation fails', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createPinCodeUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
      ),
    });
    createPinCodeUseCase.execute.mockRejectedValueOnce(
      new UnprocessableEntityException('Omnilock down'),
    );

    // Should NOT throw
    await expect(useCase.execute(BASE_DTO)).resolves.toBeDefined();
    expect(mockLogger.warn).toHaveBeenCalled();
  });

  it('throws BadRequestException when value is non-numeric', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE,
      ),
    });

    await expect(
      useCase.execute({ ...BASE_DTO, value: 'not-a-number' }),
    ).rejects.toThrow(BadRequestException);
  });
});

// ── unknown type ──────────────────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — unknown type', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException for an unsupported credential type', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase } = makeUseCase({
      credential: makeAccessCredential('UNKNOWN_TYPE' as any),
    });

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── response shape ────────────────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('removes raw from the returned access-key', async () => {
    const savedWithRaw = { id: 1, raw: 'sensitive', isRecorded: true };
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedWithRaw)
      .mockResolvedValueOnce({ ...savedWithRaw });

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
      ),
    });

    const result = await useCase.execute(BASE_DTO);

    expect(result.data.raw).toBeUndefined();
  });

  it('returns the saved access-key wrapped in { data }', async () => {
    const savedKey = { id: 7, isRecorded: true };
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce(savedKey);

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY,
      ),
    });

    const result = await useCase.execute(BASE_DTO);

    expect(result).toHaveProperty('data');
    expect(result.data.id).toBe(7);
  });
});
