import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { findBlackListEntryForCardUid } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { throwKeycardUidBlacklistedException } from 'src/modules/core/access/access-keys/shared/keycard-offline-blacklist-error.util';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { CreateAccessCredentialUseCase } from './create-access-credential.use-case';

/**
 * Unit tests for CreateAccessCredentialUseCase.
 *
 * Business rules under test:
 *  1. userCreatorId and accessPolicyId are required
 *  2. Unsupported credential type → BadRequestException
 *  3. User not found → UnprocessableEntityException
 *  4. AccessPolicy not found → UnprocessableEntityException
 *  5. AccessPolicy not valid → UnprocessableEntityException
 *  6. No lock slots with locks → UnprocessableEntityException
 *  7. Creates access keys for each lock slot with a lock
 *  8. Key creation failure is logged as warning, not thrown
 *  9. getEmailTemplateConfig routing (Staff/Hotel × PIN/MOBILE)
 * 10. Email send failure does not fail credential creation
 * 11. Returns saved credential wrapped in { data }
 */

// ── mocks ─────────────────────────────────────────────────────────────────────

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: { save: jest.fn() },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils } from 'src/shared/common/utils';

// ── helpers ───────────────────────────────────────────────────────────────────

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

function makeUser(id = 1) {
  return { id, email: 'user@test.com', name: 'Test User' };
}

function makeAccessPolicy(overrides: Partial<any> = {}) {
  return {
    id: 1,
    isActive: true,
    validFrom: new Date('2025-01-01'),
    validTo: new Date('2026-01-01'),
    buildings: [{ id: 10 }],
    floors: [],
    spaces: [{ id: 5, code: '101', description: 'Suite' }],
    subSpaces: [],
    owner: {
      id: 1,
      email: 'owner@test.com',
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
    },
    accessCredentials: [],
    code: 'HOTEL-CODE',
    ...overrides,
  };
}

function makeLockSlot(
  id: number,
  lockId: number | null = 1,
  lockOverrides: Record<string, unknown> = {},
) {
  return {
    id,
    lockId,
    lock:
      lockId !== null && lockId !== undefined
        ? {
            id: lockId,
            isActive: true,
            externalId: `lock-ext-${id}`,
            macAddress: 'AA:BB:CC:DD:EE:FF',
            timezoneOffset: 3600,
            ...lockOverrides,
          }
        : null,
  };
}

function makeStubs({
  user = makeUser(),
  accessPolicy = makeAccessPolicy(),
  lockSlots = [makeLockSlot(10, 1)],
  savedCredential = { id: 99, keys: [] },
  keyResponse = { data: { id: 50, value: '1234', isRecorded: true } },
  templateResponse = { template: { id: 1, language: 'es' } },
  getUserShouldThrow = false,
  getPolicyShouldThrow = false,
  accessPolicyIsValid = true,
  keyCreateShouldThrow = false,
  emailShouldThrow = false,
  requestSettings,
  requestTenant,
}: {
  user?: any;
  accessPolicy?: any;
  lockSlots?: any[];
  savedCredential?: any;
  keyResponse?: any;
  templateResponse?: any;
  getUserShouldThrow?: boolean;
  getPolicyShouldThrow?: boolean;
  accessPolicyIsValid?: boolean;
  keyCreateShouldThrow?: boolean;
  emailShouldThrow?: boolean;
  requestSettings?: any;
  requestTenant?: any;
} = {}) {
  const getUserUseCase = {
    execute: getUserShouldThrow
      ? jest.fn().mockRejectedValue(new Error('not found'))
      : jest.fn().mockResolvedValue({ data: user }),
  };
  const getAccessPolicyUseCase = {
    execute: getPolicyShouldThrow
      ? jest.fn().mockRejectedValue(new Error('not found'))
      : jest.fn().mockResolvedValue({ data: accessPolicy }),
  };
  const validateAccessPolicyUseCase = {
    validateForAccessCredential: jest
      .fn()
      .mockReturnValue(
        accessPolicyIsValid
          ? { isValid: true }
          : { isValid: false, reason: 'no entities' },
      ),
  };
  const listLockSlotsUseCase = {
    execute: jest.fn().mockResolvedValue({ data: lockSlots }),
  };
  const createAccessKeyUseCase = {
    execute: keyCreateShouldThrow
      ? jest.fn().mockRejectedValue(new Error('key creation failed'))
      : jest.fn().mockResolvedValue(keyResponse),
    executeOfflineBatch: jest
      .fn()
      .mockImplementation(
        async ({
          lockSlots: scopedLockSlots,
          value,
          isRecorded,
        }: {
          lockSlots: Array<{ id: number }>;
          value: string;
          isRecorded: boolean;
        }) =>
          scopedLockSlots.map((slot, index) => ({
            id: 50 + index,
            lockSlotId: slot.id,
            value,
            isRecorded,
          })),
      ),
  };
  const postEmailTemplateSendUseCase = {
    execute: emailShouldThrow
      ? jest.fn().mockRejectedValue(new Error('email failed'))
      : jest.fn().mockResolvedValue({}),
  };
  const getSettingsUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: {
        hasMobileKeyAccessCredentialExtension: true,
        hasPinCodeOnlineAccessCredentialExtension: true,
        hasPinCodeOfflineAccessCredentialExtension: true,
        hasKeycardOfflineAccessCredentialExtension: true,
        hasKeycardOnlineAccessCredentialExtension: true,
        ...requestSettings,
      },
    }),
  };
  const selectEmailTemplateAndSendUseCase = {
    execute: jest.fn().mockResolvedValue(templateResponse),
  };
  const getCardOsAccessCardUpsmParamsUseCase = {
    execute: jest.fn().mockResolvedValue({
      useACR: '1',
      cHotel: null,
      hotelInfo: 'hotel',
      upkeySectors: 'sectors',
      icKey: 'ic-key',
      signature: 'sig',
      upkeyList: [{ list: [{ mac: 'AA' }, { mac: 'BB' }] }],
    }),
  };
  const resolveKeycardOfflineBlackListUidsService = {
    resolve: jest.fn().mockResolvedValue([]),
    assertCardUidNotBlacklisted: jest.fn(),
  };
  resolveKeycardOfflineBlackListUidsService.assertCardUidNotBlacklisted.mockImplementation(
    async (params: {
      keycardUid: string;
      spaceIds: number[];
      subSpaceIds: number[];
      validFrom: Date;
      validTo: Date;
      excludeAccessCredentialId?: number;
      excludeCardUid?: string;
      extension?: string;
    }) => {
      const blackList =
        await resolveKeycardOfflineBlackListUidsService.resolve(params);
      const entry = findBlackListEntryForCardUid(blackList, params.keycardUid);
      if (
        entry &&
        !(
          params.excludeCardUid &&
          findBlackListEntryForCardUid([entry], params.excludeCardUid)
        )
      ) {
        throwKeycardUidBlacklistedException(entry);
      }
      return blackList;
    },
  );
  const sendAccessCredentialPinEmailUseCase = {
    execute: jest.fn().mockResolvedValue(undefined),
  };
  const reconcilePinOnlineCredentialTypeService = {
    execute: jest.fn().mockResolvedValue(undefined),
  };
  const deleteAccessCredentialUseCase = {
    execute: jest.fn().mockResolvedValue({ data: { message: 'deleted' } }),
  };
  const getAccessCredentialUseCase = {
    execute: jest.fn().mockResolvedValue({ data: { id: 1, keys: [] } }),
  };
  const lookupAccessKeyByCardUidService = {
    findByCardUid: jest.fn().mockResolvedValue(null),
  };
  const lockOmnilockPullStatusService = {
    resolveCredentials: jest.fn().mockResolvedValue(null),
    pullStatus: jest.fn().mockImplementation(async (lock: any) => lock),
  };
  const ensureTenantOmnilockHotelDataUseCase = {
    execute: jest.fn().mockResolvedValue(undefined),
  };
  const getLockUseCase = {
    execute: jest.fn().mockImplementation(async ({ id }: { id: number }) => ({
      data: {
        id,
        isActive: true,
        externalId: `lock-ext-${id}`,
        macAddress: 'AA:BB:CC:DD:EE:FF',
        timezoneOffset: 3600,
      },
    })),
  };

  const repo = {
    create: jest.fn().mockImplementation((dto: any) => ({ ...dto })),
    findOne: jest
      .fn()
      .mockImplementation(({ where }: any) =>
        where?.id === savedCredential.id ? { ...savedCredential } : null,
      ),
    metadata: { columns: [], relations: [] },
  };
  const repositoryService = {
    getRepository: jest.fn().mockResolvedValue(repo),
  };

  const requestContext = {
    currentUser: { id: 1 },
    tenant:
      requestTenant ??
      ({
        name: 'Hotel Test',
        subdomain: 'hotel',
        address: '123 St',
        city: 'Madrid',
        zipCode: '28001',
      } as any),
  } as any;

  const useCase = new CreateAccessCredentialUseCase(
    requestContext,
    repositoryService as any,
    mockLogger,
    getUserUseCase as any,
    getAccessPolicyUseCase as any,
    validateAccessPolicyUseCase as any,
    listLockSlotsUseCase as any,
    createAccessKeyUseCase as any,
    postEmailTemplateSendUseCase as any,
    getSettingsUseCase as any,
    selectEmailTemplateAndSendUseCase as any,
    ensureTenantOmnilockHotelDataUseCase as any,
    getCardOsAccessCardUpsmParamsUseCase as any,
    resolveKeycardOfflineBlackListUidsService as any,
    sendAccessCredentialPinEmailUseCase as any,
    reconcilePinOnlineCredentialTypeService as any,
    deleteAccessCredentialUseCase as any,
    getAccessCredentialUseCase as any,
    lookupAccessKeyByCardUidService as any,
    lockOmnilockPullStatusService as any,
    getLockUseCase as any,
  );

  return {
    useCase,
    getUserUseCase,
    getAccessPolicyUseCase,
    validateAccessPolicyUseCase,
    listLockSlotsUseCase,
    createAccessKeyUseCase,
    postEmailTemplateSendUseCase,
    getSettingsUseCase,
    selectEmailTemplateAndSendUseCase,
    ensureTenantOmnilockHotelDataUseCase,
    getCardOsAccessCardUpsmParamsUseCase,
    resolveKeycardOfflineBlackListUidsService,
    sendAccessCredentialPinEmailUseCase,
    reconcilePinOnlineCredentialTypeService,
    deleteAccessCredentialUseCase,
    getAccessCredentialUseCase,
    lookupAccessKeyByCardUidService,
    lockOmnilockPullStatusService,
    getLockUseCase,
    repositoryService,
    repo,
  };
}

const BASE_DTO = {
  accessPolicyId: 1,
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
} as any;

// ── required fields ───────────────────────────────────────────────────────────

describe('CreateAccessCredentialUseCase — required fields', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when userCreatorId is missing', async () => {
    const stubs = makeStubs();
    const ucNoUser = new CreateAccessCredentialUseCase(
      { currentUser: null, tenant: null } as any,
      { getRepository: jest.fn() } as any,
      mockLogger,
      stubs.getUserUseCase as any,
      stubs.getAccessPolicyUseCase as any,
      stubs.validateAccessPolicyUseCase as any,
      stubs.listLockSlotsUseCase as any,
      stubs.createAccessKeyUseCase as any,
      stubs.postEmailTemplateSendUseCase as any,
      stubs.getSettingsUseCase as any,
      stubs.selectEmailTemplateAndSendUseCase as any,
      { execute: jest.fn().mockResolvedValue(undefined) } as any,
      stubs.getCardOsAccessCardUpsmParamsUseCase as any,
      { resolve: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { findByCardUid: jest.fn() } as any,
      {
        resolveCredentials: jest.fn(),
        pullStatus: jest.fn(),
      } as any,
      { execute: jest.fn() } as any,
    );
    await expect(ucNoUser.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException when accessPolicyId is missing', async () => {
    const { useCase } = makeStubs();
    await expect(
      useCase.execute({ ...BASE_DTO, accessPolicyId: undefined }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException for unsupported type', async () => {
    const { useCase } = makeStubs();
    await expect(
      useCase.execute({ ...BASE_DTO, type: 'UNSUPPORTED_TYPE' as any }),
    ).rejects.toThrow(BadRequestException);
  });
});

// ── entity loading ────────────────────────────────────────────────────────────

describe('CreateAccessCredentialUseCase — entity loading', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when user is not found', async () => {
    const { useCase } = makeStubs({ getUserShouldThrow: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('throws UnprocessableEntityException when accessPolicy is not found', async () => {
    const { useCase } = makeStubs({ getPolicyShouldThrow: true });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('throws UnprocessableEntityException when accessPolicy is not valid', async () => {
    const { useCase } = makeStubs({ accessPolicyIsValid: false });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('throws UnprocessableEntityException when no lock slots with locks exist', async () => {
    const { useCase } = makeStubs({
      lockSlots: [makeLockSlot(10, null)], // lockId=null means no lock
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });
    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('accepts lock slots with lockId when lock relation is not hydrated', async () => {
    const { useCase, getCardOsAccessCardUpsmParamsUseCase, getLockUseCase } =
      makeStubs({
        lockSlots: [{ id: 10, lockId: 1 }],
      });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      keycardUid: '9998887776',
    });

    expect(getLockUseCase.execute).toHaveBeenCalledWith({ id: 1 });
    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ lockSlotIds: [10] }),
    );
  });

  it('throws BadRequestException when accessPolicy dates are inverted', async () => {
    const { useCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        validFrom: new Date('2026-01-02'),
        validTo: new Date('2026-01-01'),
      }),
    });

    await expect(useCase.execute(BASE_DTO)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('passes subSpaceIds to lock-slot query when policy has subSpaces', async () => {
    const { useCase, listLockSlotsUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        spaces: [],
        subSpaces: [{ id: 22 }],
      }),
      lockSlots: [makeLockSlot(10, 1)],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(BASE_DTO);

    expect(listLockSlotsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        spaceIds: [],
        subSpaceIds: [22],
      }),
    );
  });
});

// ── access key creation ───────────────────────────────────────────────────────

describe('CreateAccessCredentialUseCase — access key creation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('creates one access key per lock slot that has a lock', async () => {
    const { useCase, createAccessKeyUseCase } = makeStubs({
      lockSlots: [
        makeLockSlot(10, 1),
        makeLockSlot(11, 2),
        makeLockSlot(12, null),
      ],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(BASE_DTO);

    // Only 2 slots have locks
    expect(createAccessKeyUseCase.execute).toHaveBeenCalledTimes(2);
  });

  it('logs a warning but does not throw when key creation fails for a slot', async () => {
    const { useCase } = makeStubs({ keyCreateShouldThrow: true });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await expect(useCase.execute(BASE_DTO)).resolves.toBeDefined();
    expect(mockLogger.warn).toHaveBeenCalled();
  });
});

// ── email routing ─────────────────────────────────────────────────────────────

describe('CreateAccessCredentialUseCase — email routing', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sends PIN email for Staff + PIN_CODE_ONLINE when keys are ready', async () => {
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      email: 'staff@test.com',
    });

    expect(sendAccessCredentialPinEmailUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'staff@test.com' }),
    );
  });

  it('sends email for Hotel + MOBILE_KEY when email is provided', async () => {
    const { useCase, selectEmailTemplateAndSendUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      email: 'guest@hotel.com',
    });

    expect(selectEmailTemplateAndSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'guest@hotel.com' }),
    );
  });

  it('includes upkeyUrl and webAppUrl for Hotel + MOBILE_KEY when tenant urls are set', async () => {
    const { useCase, postEmailTemplateSendUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        },
        code: 'ADKV42A',
      }),
      requestTenant: {
        name: 'Hotel Test',
        subdomain: 'hotel',
        osadminTenantId: 10,
        osaccessServiceUrl: 'https://api.osaccess.cloud',
        osaccessWebUrl: 'https://hotel.osaccess.cloud',
      },
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      email: 'guest@hotel.com',
    });

    expect(postEmailTemplateSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          upkeyUrl: 'https://api.osaccess.cloud/upkey/hotel/00A-ADKV42A',
          webAppUrl: 'https://hotel.osaccess.cloud/reservation/00A-ADKV42A',
        }),
      }),
    );
  });

  it('does not include upkeyUrl or webAppUrl for Staff + MOBILE_KEY', async () => {
    const { useCase, postEmailTemplateSendUseCase } = makeStubs({
      requestTenant: {
        name: 'Hotel Test',
        subdomain: 'hotel',
        osadminTenantId: 10,
        osaccessServiceUrl: 'https://api.osaccess.cloud',
        osaccessWebUrl: 'https://hotel.osaccess.cloud',
      },
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      email: 'staff@test.com',
    });

    const content =
      postEmailTemplateSendUseCase.execute.mock.calls[0][0].content;
    expect(content.upkeyUrl).toBeUndefined();
    expect(content.webAppUrl).toBeUndefined();
  });

  it('does not send email when owner has no extension', async () => {
    const { useCase, selectEmailTemplateAndSendUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: { id: 1, email: 'o@test.com', extension: null },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({ ...BASE_DTO, email: 'a@b.com' });

    expect(selectEmailTemplateAndSendUseCase.execute).not.toHaveBeenCalled();
  });

  it('sends PIN email immediately for PIN_CODE_OFFLINE when keys are ready', async () => {
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'guest@hotel.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
      email: 'guest@hotel.com',
    });

    expect(sendAccessCredentialPinEmailUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'guest@hotel.com' }),
    );
  });

  it('does not fail credential creation when PIN email dispatch throws', async () => {
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs();
    sendAccessCredentialPinEmailUseCase.execute.mockRejectedValueOnce(
      new Error('email failed'),
    );
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await expect(
      useCase.execute({
        ...BASE_DTO,
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        email: 'a@b.com',
      }),
    ).resolves.toBeDefined();

    expect(mockLogger.error).toHaveBeenCalled();
  });

  it('falls back to owner email for Staff + MOBILE_KEY when dto email is missing', async () => {
    const ownerEmail = 'owner-staff@test.com';
    const { useCase, selectEmailTemplateAndSendUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: ownerEmail,
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      email: null,
    });

    expect(selectEmailTemplateAndSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ to: ownerEmail }),
    );
  });

  it('does not send email for Hotel + MOBILE_KEY when dto email is missing', async () => {
    const { useCase, selectEmailTemplateAndSendUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner-hotel@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      email: null,
    });

    expect(selectEmailTemplateAndSendUseCase.execute).not.toHaveBeenCalled();
  });

  it('delegates PIN email sending to SendAccessCredentialPinEmailUseCase when keys are ready', async () => {
    const generatedPin = '7777';
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs({
      keyResponse: {
        data: { id: 50, value: generatedPin, isRecorded: true },
      },
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner-staff@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      email: 'staff@test.com',
    });

    expect(sendAccessCredentialPinEmailUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'staff@test.com',
        keys: expect.arrayContaining([
          expect.objectContaining({ value: generatedPin, isRecorded: true }),
        ]),
      }),
    );
  });

  it('does not send PIN email when key is still queued (value null)', async () => {
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs({
      keyResponse: { data: { id: 50, value: null, isRecorded: false } },
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner-staff@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        },
      }),
      requestSettings: { useQueues: true },
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      email: 'staff@test.com',
      value: '5555',
    });

    expect(sendAccessCredentialPinEmailUseCase.execute).not.toHaveBeenCalled();
  });

  it('does not send PIN email when key has no recorded value yet', async () => {
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs({
      keyResponse: { data: { id: 50, value: null, isRecorded: false } },
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner-staff@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      email: 'staff@test.com',
    });

    expect(sendAccessCredentialPinEmailUseCase.execute).not.toHaveBeenCalled();
  });

  it('delegates Hotel + PIN_CODE_ONLINE email when keys are ready', async () => {
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner-hotel@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      email: 'guest@hotel.com',
    });

    expect(sendAccessCredentialPinEmailUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'guest@hotel.com' }),
    );
  });

  it('still creates credential when PIN email use case is invoked', async () => {
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await expect(
      useCase.execute({
        ...BASE_DTO,
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        email: 'staff@test.com',
      }),
    ).resolves.toBeDefined();

    expect(sendAccessCredentialPinEmailUseCase.execute).toHaveBeenCalled();
  });

  it('does not select mobile template when owner extension is unknown (PIN with email)', async () => {
    const {
      useCase,
      selectEmailTemplateAndSendUseCase,
      postEmailTemplateSendUseCase,
      sendAccessCredentialPinEmailUseCase,
    } = makeStubs({
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner@other.test',
          extension: 'OTHER_EXTENSION',
        },
      }),
    } as any);
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      email: 'x@test.com',
    });

    expect(sendAccessCredentialPinEmailUseCase.execute).toHaveBeenCalled();
    expect(selectEmailTemplateAndSendUseCase.execute).not.toHaveBeenCalled();
    expect(postEmailTemplateSendUseCase.execute).not.toHaveBeenCalled();
  });

  it('uses dto value fallback in passwordApp when key has no value', async () => {
    const fallbackValue = 'FALLBACK-XYZ';
    const { useCase, postEmailTemplateSendUseCase } = makeStubs({
      keyResponse: { data: { id: 50, value: undefined } },
      accessPolicy: makeAccessPolicy({
        owner: {
          id: 1,
          email: 'owner-staff@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        },
      }),
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      email: 'owner-staff@test.com',
      value: fallbackValue,
    });

    expect(postEmailTemplateSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          passwordApp: fallbackValue,
        }),
      }),
    );
  });

  it('delegates PIN email content building to SendAccessCredentialPinEmailUseCase', async () => {
    const { useCase, sendAccessCredentialPinEmailUseCase } = makeStubs({
      requestTenant: {
        subdomain: 'tenant-subdomain',
        address: '',
        city: '',
        zipCode: '',
      },
      accessPolicy: makeAccessPolicy({
        spaces: [{ id: 5, code: undefined, description: '' }],
        owner: {
          id: 1,
          email: 'owner-staff@test.com',
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        },
      }),
    } as any);
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      email: 'owner-staff@test.com',
    });

    expect(sendAccessCredentialPinEmailUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'owner-staff@test.com',
        accessPolicy: expect.objectContaining({
          spaces: [{ id: 5, code: undefined, description: '' }],
        }),
      }),
    );
  });
});

describe('CreateAccessCredentialUseCase — optional flags/logging', () => {
  beforeEach(() => jest.clearAllMocks());

  it('logs debug when phoneNumber is provided', async () => {
    const { useCase } = makeStubs();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      phoneNumber: '+34123456789',
    });

    expect(mockLogger.debug).toHaveBeenCalledWith(
      'CreateAccessCredentialUseCase',
      expect.stringContaining('SMS sending not implemented'),
    );
  });

  it('deletes previous active keycard credentials when invalidatePreviousAccessCredentials is true', async () => {
    const existingKeycard = {
      id: 55,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      isActive: true,
    };
    const {
      useCase,
      deleteAccessCredentialUseCase,
      getAccessCredentialUseCase,
    } = makeStubs({
      accessPolicy: makeAccessPolicy({
        accessCredentials: [existingKeycard],
      }),
    });
    getAccessCredentialUseCase.execute.mockResolvedValue({
      data: {
        ...existingKeycard,
        keys: [{ id: 1, value: '9999999999', isRecorded: true }],
      },
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      keycardUid: '1234567890',
      invalidatePreviousAccessCredentials: true,
    });

    expect(deleteAccessCredentialUseCase.execute).toHaveBeenCalledWith({
      id: 55,
    });
  });
});

describe('CreateAccessCredentialUseCase — template config helper', () => {
  it('returns null when no template mapping matches', () => {
    const { useCase } = makeStubs();
    const result = (useCase as any).getEmailTemplateConfig(
      ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      true,
      false,
    );

    expect(result).toBeNull();
  });
});

// ── response ──────────────────────────────────────────────────────────────────

const KEYCARD_OFFLINE_DTO = {
  accessPolicyId: 1,
  type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
  keycardUid: '9998887776',
};

describe('CreateAccessCredentialUseCase — KEYCARD_OFFLINE', () => {
  beforeEach(() => jest.clearAllMocks());

  const FULL_UPSM = {
    useACR: '1',
    cHotel: null,
    hotelInfo: 'hotel',
    upkeySectors: 'sectors',
    icKey: 'ic-key',
    signature: 'sig',
    upkeyList: [{ list: [{ mac: 'AA' }, { mac: 'BB' }] }],
  };

  it('generates one UPSM payload for all lock slots and reuses it on every key', async () => {
    const upsmJson = JSON.stringify(FULL_UPSM);
    const {
      useCase,
      createAccessKeyUseCase,
      getCardOsAccessCardUpsmParamsUseCase,
    } = makeStubs({
      lockSlots: [makeLockSlot(10, 1), makeLockSlot(11, 2)],
      keyResponse: { data: { id: 50, value: upsmJson } },
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(KEYCARD_OFFLINE_DTO);

    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalledTimes(
      1,
    );
    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        lockSlotIds: [10, 11],
        allowLockOut: true,
        skipWarning: true,
      }),
    );
    expect(createAccessKeyUseCase.execute).not.toHaveBeenCalled();
    expect(createAccessKeyUseCase.executeOfflineBatch).toHaveBeenCalledTimes(1);
    expect(createAccessKeyUseCase.executeOfflineBatch).toHaveBeenCalledWith(
      expect.objectContaining({
        value: upsmJson,
        isRecorded: false,
        lockSlots: expect.arrayContaining([
          expect.objectContaining({ id: 10 }),
          expect.objectContaining({ id: 11 }),
        ]),
      }),
    );
  });

  it('passes prior invalidated card UIDs as blackList when creating KEYCARD_OFFLINE', async () => {
    const {
      useCase,
      getCardOsAccessCardUpsmParamsUseCase,
      resolveKeycardOfflineBlackListUidsService,
    } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    resolveKeycardOfflineBlackListUidsService.resolve.mockResolvedValue([
      { uid: '8D18DFF0', validTo: new Date('2026-06-01T00:00:00.000Z') },
    ]);
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(KEYCARD_OFFLINE_DTO);

    expect(
      resolveKeycardOfflineBlackListUidsService.assertCardUidNotBlacklisted,
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        spaceIds: [5],
        subSpaceIds: [],
        keycardUid: KEYCARD_OFFLINE_DTO.keycardUid,
      }),
    );
    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        blackList: [
          { uid: '8D18DFF0', validTo: new Date('2026-06-01T00:00:00.000Z') },
        ],
      }),
    );
  });

  it('omits blackList from UPSM request when resolver returns no prior UIDs', async () => {
    const {
      useCase,
      getCardOsAccessCardUpsmParamsUseCase,
      resolveKeycardOfflineBlackListUidsService,
    } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    resolveKeycardOfflineBlackListUidsService.resolve.mockResolvedValue([]);
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(KEYCARD_OFFLINE_DTO);

    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        blackList: undefined,
      }),
    );
  });

  it('throws UnprocessableEntityException when keycardUid is missing', async () => {
    const { useCase } = makeStubs({ lockSlots: [makeLockSlot(10, 1)] });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await expect(
      useCase.execute({
        accessPolicyId: 1,
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws KEYCARD_UID_BLACKLISTED when keycardUid matches a blackList entry', async () => {
    const { useCase, resolveKeycardOfflineBlackListUidsService } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    resolveKeycardOfflineBlackListUidsService.resolve.mockResolvedValue([
      { uid: 'C61A8B3A', validTo: new Date('2026-06-01T00:00:00.000Z') },
    ]);

    await expect(
      useCase.execute({
        ...KEYCARD_OFFLINE_DTO,
        keycardUid: '3323628346',
      }),
    ).rejects.toMatchObject({
      response: {
        message: expect.stringContaining('blocked on these locks'),
        extensions: {
          code: 'KEYCARD_UID_BLACKLISTED',
          blockedUntil: '2026-06-01T00:00:00.000Z',
        },
      },
    });
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });

  it('reuses precomputedUpsm and skips CardUPSM generation', async () => {
    const upsmJson = JSON.stringify(FULL_UPSM);
    const {
      useCase,
      getCardOsAccessCardUpsmParamsUseCase,
      createAccessKeyUseCase,
    } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...KEYCARD_OFFLINE_DTO,
      precomputedUpsm: upsmJson,
    });

    expect(getCardOsAccessCardUpsmParamsUseCase.execute).not.toHaveBeenCalled();
    expect(createAccessKeyUseCase.executeOfflineBatch).toHaveBeenCalledWith(
      expect.objectContaining({
        value: upsmJson,
        isRecorded: false,
      }),
    );
  });

  it('creates recorded keys when recordedCardUid is provided', async () => {
    const upsmJson = JSON.stringify(FULL_UPSM);
    const { useCase, createAccessKeyUseCase } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...KEYCARD_OFFLINE_DTO,
      precomputedUpsm: upsmJson,
      recordedCardUid: 'AABBCCDD',
    });

    expect(createAccessKeyUseCase.executeOfflineBatch).toHaveBeenCalledWith(
      expect.objectContaining({
        isRecorded: true,
        value: BigInt('0xAABBCCDD').toString(),
      }),
    );
  });

  it('skips blacklist assert when skipBlacklistAssert is true', async () => {
    const { useCase, resolveKeycardOfflineBlackListUidsService } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...KEYCARD_OFFLINE_DTO,
      skipBlacklistAssert: true,
    });

    expect(
      resolveKeycardOfflineBlackListUidsService.assertCardUidNotBlacklisted,
    ).not.toHaveBeenCalled();
    expect(
      resolveKeycardOfflineBlackListUidsService.resolve,
    ).toHaveBeenCalled();
  });

  it('persists confirmationTimeMs from acceptStartedAt', async () => {
    const now = 1_800_000_000_000;
    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(now);
    const { useCase } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...KEYCARD_OFFLINE_DTO,
      acceptStartedAt: now - 1420,
    });

    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({ confirmationTimeMs: 1420 }),
      }),
    );
    nowSpy.mockRestore();
  });

  it('stores null confirmationTimeMs when acceptStartedAt is invalid', async () => {
    const { useCase } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...KEYCARD_OFFLINE_DTO,
      acceptStartedAt: 0,
    });

    expect(RepositoryUtils.save).toHaveBeenCalledWith(
      expect.objectContaining({
        entity: expect.objectContaining({ confirmationTimeMs: null }),
      }),
    );
  });

  it('does not persist AccessCredential when UPSM generation fails', async () => {
    const { useCase, getCardOsAccessCardUpsmParamsUseCase } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    getCardOsAccessCardUpsmParamsUseCase.execute.mockRejectedValue(
      new UnprocessableEntityException(
        'LockSlots [10] have missing or invalid lock data',
      ),
    );

    await expect(useCase.execute(KEYCARD_OFFLINE_DTO)).rejects.toThrow(
      UnprocessableEntityException,
    );
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });

  it('persists AccessCredential after successful UPSM generation', async () => {
    const {
      useCase,
      getCardOsAccessCardUpsmParamsUseCase,
      createAccessKeyUseCase,
      repo,
    } = makeStubs({
      lockSlots: [makeLockSlot(10, 1)],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(KEYCARD_OFFLINE_DTO);

    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenCalled();
    expect(repo.create).toHaveBeenCalledWith(
      expect.objectContaining({
        keyResult: expect.stringContaining('"useACR"'),
      }),
    );
    expect(createAccessKeyUseCase.executeOfflineBatch).toHaveBeenCalled();
  });

  it('syncs incomplete locks before UPSM and continues when sync fills mac/timezone', async () => {
    const incompleteSlot = makeLockSlot(10, 7, {
      macAddress: null,
      timezoneOffset: null,
      externalId: '12345',
    });
    const {
      useCase,
      lockOmnilockPullStatusService,
      getCardOsAccessCardUpsmParamsUseCase,
    } = makeStubs({
      lockSlots: [incompleteSlot],
    });
    lockOmnilockPullStatusService.resolveCredentials.mockResolvedValue({
      omnilockClientId: 'client',
      omnilockMasterAccessToken: 'token',
    });
    lockOmnilockPullStatusService.pullStatus.mockResolvedValue({
      ...incompleteSlot.lock,
      macAddress: '11:22:33:44:55:66',
      timezoneOffset: 3600,
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(KEYCARD_OFFLINE_DTO);

    expect(lockOmnilockPullStatusService.pullStatus).toHaveBeenCalledTimes(1);
    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenCalled();
  });

  it('does not persist when Omnilock sync leaves lock incomplete', async () => {
    const incompleteSlot = makeLockSlot(10, 7, {
      macAddress: null,
      timezoneOffset: null,
      externalId: '999',
    });
    const {
      useCase,
      lockOmnilockPullStatusService,
      getCardOsAccessCardUpsmParamsUseCase,
    } = makeStubs({
      lockSlots: [incompleteSlot],
    });
    lockOmnilockPullStatusService.pullStatus.mockResolvedValue({
      ...incompleteSlot.lock,
      macAddress: null,
      timezoneOffset: null,
    });

    await expect(useCase.execute(KEYCARD_OFFLINE_DTO)).rejects.toMatchObject({
      response: {
        extensions: {
          code: 'KEYCARD_OFFLINE_INCOMPLETE_LOCK_DATA',
          incompleteLocks: [
            expect.objectContaining({
              lockSlotId: 10,
              lockId: 7,
              externalId: '999',
              missingMacAddress: true,
              missingTimezoneOffset: true,
            }),
          ],
        },
      },
    });
    expect(lockOmnilockPullStatusService.pullStatus).toHaveBeenCalled();
    expect(getCardOsAccessCardUpsmParamsUseCase.execute).not.toHaveBeenCalled();
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });

  it('ignores lockslots without lock and only syncs incomplete locks in scope', async () => {
    const completeSlot = makeLockSlot(10, 1);
    const slotWithoutLock = makeLockSlot(11, null);
    const incompleteSlot = makeLockSlot(12, 8, {
      macAddress: '',
      timezoneOffset: undefined,
      externalId: '888',
    });
    const { useCase, lockOmnilockPullStatusService, listLockSlotsUseCase } =
      makeStubs({
        lockSlots: [completeSlot, slotWithoutLock, incompleteSlot],
      });
    lockOmnilockPullStatusService.pullStatus.mockResolvedValue({
      ...incompleteSlot.lock,
      macAddress: 'AA:BB:CC:DD:EE:11',
      timezoneOffset: 0,
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(KEYCARD_OFFLINE_DTO);

    expect(listLockSlotsUseCase.execute).toHaveBeenCalled();
    expect(lockOmnilockPullStatusService.pullStatus).toHaveBeenCalledTimes(1);
    expect(lockOmnilockPullStatusService.pullStatus).toHaveBeenCalledWith(
      expect.objectContaining({ id: 8, externalId: '888' }),
      undefined,
    );
  });

  it('hydrates unhydrated lockId, syncs incomplete lock, then creates KEYCARD_OFFLINE', async () => {
    const {
      useCase,
      getLockUseCase,
      lockOmnilockPullStatusService,
      getCardOsAccessCardUpsmParamsUseCase,
    } = makeStubs({
      lockSlots: [{ id: 10, lockId: 42, lock: null }],
    });
    getLockUseCase.execute.mockResolvedValue({
      data: {
        id: 42,
        externalId: '77001',
        macAddress: null,
        timezoneOffset: null,
      },
    });
    lockOmnilockPullStatusService.resolveCredentials.mockResolvedValue({
      omnilockClientId: 'client',
      omnilockMasterAccessToken: 'token',
    });
    lockOmnilockPullStatusService.pullStatus.mockResolvedValue({
      id: 42,
      externalId: '77001',
      macAddress: 'DE:AD:BE:EF:00:01',
      timezoneOffset: 3600,
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute(KEYCARD_OFFLINE_DTO);

    expect(getLockUseCase.execute).toHaveBeenCalledWith({ id: 42 });
    expect(lockOmnilockPullStatusService.pullStatus).toHaveBeenCalledWith(
      expect.objectContaining({ id: 42, macAddress: null }),
      expect.anything(),
    );
    expect(getCardOsAccessCardUpsmParamsUseCase.execute).toHaveBeenCalled();
    expect(RepositoryUtils.save).toHaveBeenCalled();
  });

  it('hydrates unhydrated incomplete lock, sync fails, does not persist AccessCredential', async () => {
    const {
      useCase,
      getLockUseCase,
      lockOmnilockPullStatusService,
      getCardOsAccessCardUpsmParamsUseCase,
    } = makeStubs({
      lockSlots: [{ id: 10, lockId: 42 }],
    });
    getLockUseCase.execute.mockResolvedValue({
      data: {
        id: 42,
        externalId: '77002',
        macAddress: null,
        timezoneOffset: null,
      },
    });
    lockOmnilockPullStatusService.pullStatus.mockResolvedValue({
      id: 42,
      externalId: '77002',
      macAddress: null,
      timezoneOffset: null,
    });

    await expect(useCase.execute(KEYCARD_OFFLINE_DTO)).rejects.toMatchObject({
      response: {
        extensions: {
          code: 'KEYCARD_OFFLINE_INCOMPLETE_LOCK_DATA',
          incompleteLocks: [
            expect.objectContaining({
              lockSlotId: 10,
              lockId: 42,
              externalId: '77002',
            }),
          ],
        },
      },
    });
    expect(getLockUseCase.execute).toHaveBeenCalledWith({ id: 42 });
    expect(lockOmnilockPullStatusService.pullStatus).toHaveBeenCalled();
    expect(getCardOsAccessCardUpsmParamsUseCase.execute).not.toHaveBeenCalled();
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });
});

describe('CreateAccessCredentialUseCase — PIN_CODE_OFFLINE', () => {
  beforeEach(() => jest.clearAllMocks());

  it('creates one access key per lock slot without precomputed UPSM', async () => {
    const {
      useCase,
      createAccessKeyUseCase,
      getCardOsAccessCardUpsmParamsUseCase,
    } = makeStubs({
      lockSlots: [makeLockSlot(10, 1), makeLockSlot(11, 2)],
      keyResponse: { data: { id: 50, value: '4829103' } },
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      accessPolicyId: 1,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
    });

    expect(getCardOsAccessCardUpsmParamsUseCase.execute).not.toHaveBeenCalled();
    expect(createAccessKeyUseCase.execute).toHaveBeenCalledTimes(2);
    expect(createAccessKeyUseCase.execute).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ lockSlotId: 10 }),
    );
    expect(createAccessKeyUseCase.execute).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ lockSlotId: 11 }),
    );
    expect(createAccessKeyUseCase.execute.mock.calls[0][0].value).toBeNull();
    expect(createAccessKeyUseCase.execute.mock.calls[1][0].value).toBeNull();
  });

  it('collects keys with per-lock PIN values for multi-lock offline PIN', async () => {
    const pinBySlot: Record<number, string> = { 10: '1111111', 11: '2222222' };
    const { useCase, createAccessKeyUseCase } = makeStubs({
      lockSlots: [makeLockSlot(10, 1), makeLockSlot(11, 2)],
    });
    createAccessKeyUseCase.execute.mockImplementation(
      ({ lockSlotId }: { lockSlotId: number }) =>
        Promise.resolve({
          data: { id: lockSlotId, value: pinBySlot[lockSlotId] },
        }),
    );
    (RepositoryUtils.save as jest.Mock).mockImplementation(({ entity }) =>
      Promise.resolve({ ...entity, id: 99 }),
    );

    const result = await useCase.execute({
      accessPolicyId: 1,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
    });

    expect(result.data.keys).toHaveLength(2);
    expect(result.data.keys.map((k: { value: string }) => k.value)).toEqual([
      '1111111',
      '2222222',
    ]);
  });
});

describe('CreateAccessCredentialUseCase — response', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns the saved credential wrapped in { data }', async () => {
    const { useCase } = makeStubs();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({
      id: 99,
      type: 'PIN_CODE_ONLINE',
    });

    const result = await useCase.execute(BASE_DTO);

    expect(result).toHaveProperty('data');
    expect(result.data.id).toBe(99);
  });

  it('attaches created keys to the saved credential', async () => {
    const { useCase } = makeStubs({
      lockSlots: [makeLockSlot(10, 1), makeLockSlot(11, 2)],
      keyResponse: { data: { id: 50, value: '9999' } },
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    const result = await useCase.execute(BASE_DTO);

    // Both keys have a value, so both are attached
    expect(result.data.keys).toHaveLength(2);
  });

  it('attaches keys with null value when online provisioning is pending', async () => {
    const { useCase } = makeStubs({
      lockSlots: [makeLockSlot(10, 1), makeLockSlot(11, 2)],
      keyResponse: {
        data: { id: 50, value: null, isRecorded: false },
      },
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    const result = await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
    });

    expect(result.data.keys).toHaveLength(2);
    expect(result.data.keys.every((key: any) => key.value === null)).toBe(true);
    expect(result.data.keys.every((key: any) => key.isRecorded === false)).toBe(
      true,
    );
  });
});
