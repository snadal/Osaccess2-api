import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import { AccessProvisioningTask } from '../../../access-provisioning-tasks/entities/access-provisioning-task.entity';
import {
  ACCESS_PROVISIONING_TASK_STATUS_PENDING,
  ONLINE_ACCESS_PROVISIONING_QUEUE_NAME,
} from '../../shared/access-key-online-provisioning.util';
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
 *  7. Switch per credential type: KEYCARD_OFFLINE, KEYCARD_ONLINE, MOBILE_KEY, PIN_CODE_ONLINE, PIN_CODE_OFFLINE
 *  8. PIN_CODE_ONLINE: saves value before Omnilock; marks isFailed without throwing when Omnilock fails
 *  9. Unknown type → BadRequestException
 * 10. raw field removed from response
 * 11. settings.useQueues: online types enqueue task with value=null; offline types stay sync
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
  const keyRepo = {
    create: jest.fn().mockReturnValue({ ...savedKey }),
    metadata: { columns: [], relations: [] },
  };
  const taskRepo = {
    create: jest.fn().mockImplementation((dto: any) => ({ id: 900, ...dto })),
    metadata: { columns: [], relations: [] },
  };
  return {
    service: {
      getRepository: jest.fn().mockImplementation((entity: any) => {
        if (entity === AccessProvisioningTask) {
          return Promise.resolve(taskRepo);
        }
        return Promise.resolve(keyRepo);
      }),
    },
    keyRepo,
    taskRepo,
  };
}

function makeUseCase({
  credential = makeAccessCredential(
    ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
  ),
  lockSlot = makeLockSlot(),
  savedKey = makeSavedKey(),
  keycardOnCardResponse = { data: { upkeyList: [] } },
  keycardOnLockResponse = { data: { cardId: 55 } },
  mobileResponse = {
    data: { keyId: 'key-99', lockData: 'ldata', keyboardPwdId: null },
  },
  pinCodeResponse = { data: { keyboardPwdId: 77 } },
  pinCodeOfflineResponse = { data: { pinCode: '3133859' } },
  getCredentialShouldThrow = false,
  getLockSlotShouldThrow = false,
  requestUser = { id: 1 },
  settings = { useQueues: false },
}: {
  credential?: any;
  lockSlot?: any;
  savedKey?: any;
  keycardOnCardResponse?: any;
  keycardOnLockResponse?: any;
  mobileResponse?: any;
  pinCodeResponse?: any;
  pinCodeOfflineResponse?: any;
  getCredentialShouldThrow?: boolean;
  getLockSlotShouldThrow?: boolean;
  requestUser?: any;
  settings?: any;
} = {}) {
  const {
    service: repositoryService,
    keyRepo: repo,
    taskRepo,
  } = makeRepositoryService(savedKey);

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

  const createKeycardOfflineUseCase = {
    execute: jest.fn().mockResolvedValue(keycardOnCardResponse),
  };

  const createKeycardOnlineUseCase = {
    execute: jest.fn().mockResolvedValue(keycardOnLockResponse),
  };

  const createMobileKeyUseCase = {
    execute: jest.fn().mockResolvedValue(mobileResponse),
  };

  const createPinCodeOnlineUseCase = {
    execute: jest.fn().mockResolvedValue(pinCodeResponse),
  };

  const createPinCodeOfflineUseCase = {
    execute: jest.fn().mockResolvedValue(pinCodeOfflineResponse),
  };

  const requestContext = {
    currentUser: requestUser,
  } as any;

  const getSettingsUseCase = {
    execute: jest.fn().mockResolvedValue({ data: settings }),
  };

  const useCase = new CreateAccessKeyUseCase(
    requestContext,
    repositoryService as any,
    mockLogger,
    getAccessCredentialUseCase as any,
    getLockSlotUseCase as any,
    createKeycardOfflineUseCase as any,
    createKeycardOnlineUseCase as any,
    createMobileKeyUseCase as any,
    createPinCodeOnlineUseCase as any,
    createPinCodeOfflineUseCase as any,
    getSettingsUseCase as any,
  );

  return {
    useCase,
    repo,
    taskRepo,
    getAccessCredentialUseCase,
    getLockSlotUseCase,
    createKeycardOfflineUseCase,
    createKeycardOnlineUseCase,
    createMobileKeyUseCase,
    createPinCodeOnlineUseCase,
    createPinCodeOfflineUseCase,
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
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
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
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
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

// ── switch: KEYCARD_OFFLINE ───────────────────────────────────────

describe('CreateAccessKeyUseCase — KEYCARD_DATA_ON_CARD', () => {
  beforeEach(() => jest.clearAllMocks());

  it('delegates to createKeycardOfflineUseCase', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ ...savedKey });

    const { useCase, createKeycardOfflineUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      ),
      savedKey,
    });

    await useCase.execute(BASE_DTO);

    expect(createKeycardOfflineUseCase.execute).toHaveBeenCalledWith({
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

    const { useCase, createKeycardOfflineUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      ),
      savedKey,
    });

    await useCase.execute({ ...BASE_DTO, value: upsmPayload });

    expect(createKeycardOfflineUseCase.execute).not.toHaveBeenCalled();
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

    const { useCase, createKeycardOfflineUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      ),
    });
    createKeycardOfflineUseCase.execute.mockRejectedValueOnce(
      new Error('crypto fail'),
    );

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });
});

// ── switch: KEYCARD_ONLINE ───────────────────────────────────────

describe('CreateAccessKeyUseCase — KEYCARD_DATA_ON_LOCK', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when no card number (value) is provided', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
      ),
    });

    await expect(
      useCase.execute({ ...BASE_DTO, value: undefined }),
    ).rejects.toThrow(BadRequestException);
  });

  it('delegates to createKeycardOnlineUseCase with the card number', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createKeycardOnlineUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
      ),
    });

    await useCase.execute({ ...BASE_DTO, value: 'CARD-001' });

    expect(createKeycardOnlineUseCase.execute).toHaveBeenCalledWith({
      accessCredentialId: 10,
      lockSlotId: 20,
      cardNumber: 'CARD-001',
    });
    expect(RepositoryUtils.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({
          value: 'CARD-001',
          isRecorded: true,
        }),
      }),
    );
  });
});

// ── switch: MOBILE_KEY ─────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — MOBILE_KEY', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when accessPolicy.ownerId is missing', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        { accessPolicy: { id: 1, isActive: true, ownerId: null } },
      ),
    });

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('delegates to createMobileKeyUseCase with ownerId', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createMobileKeyUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        { accessPolicy: { id: 1, isActive: true, ownerId: 42 } },
      ),
    });

    await useCase.execute(BASE_DTO);

    expect(createMobileKeyUseCase.execute).toHaveBeenCalledWith({
      accessCredentialId: 10,
      lockSlotId: 20,
      userId: 42,
    });
    expect(RepositoryUtils.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({
          value: 'ldata',
          externalId: 'key-99',
          isRecorded: true,
        }),
      }),
    );
  });

  it('throws when Omnilock does not return lockData', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase, createMobileKeyUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        { accessPolicy: { id: 1, isActive: true, ownerId: 42 } },
      ),
      mobileResponse: { data: { keyId: 'key-99', lockData: null } },
    });

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
    expect(createMobileKeyUseCase.execute).toHaveBeenCalled();
  });
});

// ── switch: PIN_CODE_ONLINE ───────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — PIN_CODE_ONLINE', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses the provided value as pin code when given', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createPinCodeOnlineUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ),
    });

    await useCase.execute({ ...BASE_DTO, value: '1234' });

    expect(createPinCodeOnlineUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ pinCode: 1234 }),
    );
    expect(RepositoryUtils.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({
          value: '1234',
        }),
      }),
    );
  });

  it('generates a random 4-digit pin when no value is provided', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createPinCodeOnlineUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ),
    });

    await useCase.execute(BASE_DTO);

    const { pinCode } = createPinCodeOnlineUseCase.execute.mock.calls[0][0];
    expect(pinCode).toBeGreaterThanOrEqual(1000);
    expect(pinCode).toBeLessThanOrEqual(9999);
  });

  it('falls back to offline PIN when Omnilock PIN creation fails', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createPinCodeOnlineUseCase, createPinCodeOfflineUseCase } =
      makeUseCase({
        credential: makeAccessCredential(
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        ),
      });
    createPinCodeOnlineUseCase.execute.mockRejectedValueOnce(
      new UnprocessableEntityException('Omnilock down'),
    );

    await expect(useCase.execute(BASE_DTO)).resolves.toBeDefined();
    expect(createPinCodeOfflineUseCase.execute).toHaveBeenCalledWith({
      accessCredentialId: 10,
      lockSlotId: 20,
    });
    expect(RepositoryUtils.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({
          type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
          value: '3133859',
          isRecorded: true,
        }),
      }),
    );
  });

  it('throws BadRequestException when value is non-numeric', async () => {
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(makeSavedKey());

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ),
    });

    await expect(
      useCase.execute({ ...BASE_DTO, value: 'not-a-number' }),
    ).rejects.toThrow(BadRequestException);
  });
});

// ── switch: PIN_CODE_OFFLINE ──────────────────────────────────────────────────

describe('CreateAccessKeyUseCase — PIN_CODE_OFFLINE', () => {
  beforeEach(() => jest.clearAllMocks());

  it('generates offline pin code locally and marks access-key as recorded', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createPinCodeOfflineUseCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      ),
    });

    await useCase.execute(BASE_DTO);

    expect(createPinCodeOfflineUseCase.execute).toHaveBeenCalledWith({
      accessCredentialId: 10,
      lockSlotId: 20,
    });
    expect(RepositoryUtils.save).toHaveBeenLastCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({
          value: '3133859',
          isRecorded: true,
        }),
      }),
    );
  });
});

describe('CreateAccessKeyUseCase — online queues (settings.useQueues)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('enqueues PIN_CODE_ONLINE without setting value until callback', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createPinCodeOnlineUseCase, taskRepo } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ),
      settings: { useQueues: true },
    });

    const result = await useCase.execute(BASE_DTO);

    expect(createPinCodeOnlineUseCase.execute).not.toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(3);
    expect(result.data.isRecorded).toBe(false);
    const lastSaveCall = (RepositoryUtils.save as jest.Mock).mock.calls.at(
      -1,
    )?.[0];
    expect(lastSaveCall.entity.value).toBeNull();
    expect(taskRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          accessCredentialId: 10,
          lockSlotId: 20,
          startDate: new Date('2025-01-01').getTime().toString(),
          endDate: new Date('2026-01-01').getTime().toString(),
        }),
      }),
    );
  });

  it('enqueues KEYCARD_ONLINE with card UID in payload but not on AccessKey.value', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createKeycardOnlineUseCase, taskRepo } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
      ),
      settings: { useQueues: true },
    });

    const result = await useCase.execute({
      ...BASE_DTO,
      value: '1234567890',
    });

    expect(createKeycardOnlineUseCase.execute).not.toHaveBeenCalled();
    const lastSaveCall = (RepositoryUtils.save as jest.Mock).mock.calls.at(
      -1,
    )?.[0];
    expect(lastSaveCall.entity.value).toBeNull();
    expect(taskRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({ cardNumber: '1234567890' }),
      }),
    );
    expect(result.data.isRecorded).toBe(false);
  });

  it('enqueues MOBILE_KEY without setting value until callback', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ id: 900, status: 'PENDING' })
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, createMobileKeyUseCase, taskRepo } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
        { accessPolicy: { id: 1, isActive: true, ownerId: 99 } },
      ),
      settings: { useQueues: true },
    });

    const result = await useCase.execute(BASE_DTO);

    expect(createMobileKeyUseCase.execute).not.toHaveBeenCalled();
    expect(result.data.isRecorded).toBe(false);
    const lastSaveCall = (RepositoryUtils.save as jest.Mock).mock.calls.at(
      -1,
    )?.[0];
    expect(lastSaveCall.entity.value).toBeNull();
    expect(taskRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        key: { id: savedKey.id },
        name: 'provision-mobile_key',
        queueName: ONLINE_ACCESS_PROVISIONING_QUEUE_NAME,
        status: ACCESS_PROVISIONING_TASK_STATUS_PENDING,
        payload: {
          accessCredentialId: 10,
          lockSlotId: 20,
          userId: 99,
          startDate: new Date('2025-01-01').getTime().toString(),
          endDate: new Date('2026-01-01').getTime().toString(),
        },
      }),
    );
  });

  it('includes provided pinCode in payload but keeps AccessKey.value null', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ id: 900, status: 'PENDING' })
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase, taskRepo } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ),
      settings: { useQueues: true },
    });

    await useCase.execute({ ...BASE_DTO, value: '4321' });

    const lastSaveCall = (RepositoryUtils.save as jest.Mock).mock.calls.at(
      -1,
    )?.[0];
    expect(lastSaveCall.entity.value).toBeNull();
    expect(taskRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'provision-pin_code_online',
        payload: expect.objectContaining({ pinCode: 4321 }),
      }),
    );
  });

  it('throws BadRequestException for non-numeric pin when enqueuing PIN_CODE_ONLINE', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock).mockResolvedValueOnce(savedKey);

    const { useCase, taskRepo } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      ),
      settings: { useQueues: true },
    });

    await expect(
      useCase.execute({ ...BASE_DTO, value: 'abcd' }),
    ).rejects.toThrow(BadRequestException);
    expect(taskRepo.create).not.toHaveBeenCalled();
  });

  it('persists provisioning task via RepositoryUtils.save before updating the key', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({ id: 900, status: 'PENDING' })
      .mockResolvedValueOnce({ ...savedKey, raw: undefined });

    const { useCase } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
      ),
      settings: { useQueues: true },
    });

    await useCase.execute({ ...BASE_DTO, value: '9999888877' });

    const saveCalls = (RepositoryUtils.save as jest.Mock).mock.calls;
    expect(saveCalls).toHaveLength(3);
    expect(saveCalls[0][0].operation).toBe('creating');
    expect(saveCalls[1][0].operation).toBe('creating');
    expect(saveCalls[2][0].operation).toBe('updating');
  });

  it('does not enqueue PIN_CODE_OFFLINE when useQueues is true', async () => {
    const savedKey = makeSavedKey();
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({
        ...savedKey,
        value: '3133859',
        isRecorded: true,
      });

    const { useCase, createPinCodeOfflineUseCase, taskRepo } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      ),
      settings: { useQueues: true },
    });

    const result = await useCase.execute(BASE_DTO);

    expect(createPinCodeOfflineUseCase.execute).toHaveBeenCalled();
    expect(taskRepo.create).not.toHaveBeenCalled();
    expect(result.data.value).toBe('3133859');
    expect(result.data.isRecorded).toBe(true);
  });

  it('does not enqueue KEYCARD_OFFLINE when useQueues is true', async () => {
    const savedKey = makeSavedKey();
    const upsmData = {
      useACR: '1',
      cHotel: null,
      hotelInfo: 'hotel',
      upkeySectors: 'sectors',
      icKey: 'ic-key',
      signature: 'sig',
      upkeyList: [{ list: [{ mac: 'AA' }, { mac: 'BB' }] }],
    };
    const upsmPayload = JSON.stringify(upsmData);
    (RepositoryUtils.save as jest.Mock)
      .mockResolvedValueOnce(savedKey)
      .mockResolvedValueOnce({
        ...savedKey,
        value: upsmPayload,
        isRecorded: false,
      });

    const { useCase, createKeycardOfflineUseCase, taskRepo } = makeUseCase({
      credential: makeAccessCredential(
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      ),
      keycardOnCardResponse: { data: upsmData },
      settings: { useQueues: true },
    });

    const result = await useCase.execute(BASE_DTO);

    expect(createKeycardOfflineUseCase.execute).toHaveBeenCalled();
    expect(taskRepo.create).not.toHaveBeenCalled();
    expect(result.data.value).toBe(upsmPayload);
    expect(result.data.isRecorded).toBe(false);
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
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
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
        ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      ),
    });

    const result = await useCase.execute(BASE_DTO);

    expect(result).toHaveProperty('data');
    expect(result.data.id).toBe(7);
  });
});
