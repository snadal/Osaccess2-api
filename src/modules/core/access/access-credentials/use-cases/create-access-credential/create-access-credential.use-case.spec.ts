import {
  BadRequestException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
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

function makeLockSlot(id: number, lockId: number | null = 1) {
  return {
    id,
    lockId,
    lock:
      lockId !== null && lockId !== undefined
        ? { id: lockId, isActive: true, externalId: `lock-ext-${id}` }
        : null,
  };
}

function makeStubs({
  user = makeUser(),
  accessPolicy = makeAccessPolicy(),
  lockSlots = [makeLockSlot(10, 1)],
  savedCredential = { id: 99, keys: [] },
  keyResponse = { data: { id: 50, value: '1234' } },
  templateResponse = { template: { id: 1, language: 'es' } },
  getUserShouldThrow = false,
  getPolicyShouldThrow = false,
  accessPolicyIsValid = true,
  keyCreateShouldThrow = false,
  emailShouldThrow = false,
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
  };
  const postEmailTemplateSendUseCase = {
    execute: emailShouldThrow
      ? jest.fn().mockRejectedValue(new Error('email failed'))
      : jest.fn().mockResolvedValue({}),
  };
  const listSettingsUseCase = {
    execute: jest.fn().mockResolvedValue({ data: [] }),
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

  const repo = {
    create: jest.fn().mockImplementation((dto: any) => ({ ...dto })),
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
    listSettingsUseCase as any,
    selectEmailTemplateAndSendUseCase as any,
    getCardOsAccessCardUpsmParamsUseCase as any,
  );

  return {
    useCase,
    getUserUseCase,
    getAccessPolicyUseCase,
    validateAccessPolicyUseCase,
    listLockSlotsUseCase,
    createAccessKeyUseCase,
    postEmailTemplateSendUseCase,
    listSettingsUseCase,
    selectEmailTemplateAndSendUseCase,
    getCardOsAccessCardUpsmParamsUseCase,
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
      stubs.listSettingsUseCase as any,
      stubs.selectEmailTemplateAndSendUseCase as any,
      stubs.getCardOsAccessCardUpsmParamsUseCase as any,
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
    const { useCase, getCardOsAccessCardUpsmParamsUseCase } = makeStubs({
      lockSlots: [{ id: 10, lockId: 1 }],
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    });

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

  it('sends email for Staff + PIN_CODE_ONLINE when email is provided in DTO', async () => {
    const { useCase, selectEmailTemplateAndSendUseCase } = makeStubs({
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

    expect(selectEmailTemplateAndSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'staff@test.com' }),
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

  it('does not send email for PIN_CODE_OFFLINE even when email is provided', async () => {
    const { useCase, selectEmailTemplateAndSendUseCase } = makeStubs({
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

    expect(selectEmailTemplateAndSendUseCase.execute).not.toHaveBeenCalled();
  });

  it('does not fail credential creation when email sending throws', async () => {
    const { useCase } = makeStubs({ emailShouldThrow: true });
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

  it('uses generated PIN code (accessKey.value) in email content for PIN_CODE_ONLINE', async () => {
    const generatedPin = '7777';
    const {
      useCase,
      postEmailTemplateSendUseCase,
      selectEmailTemplateAndSendUseCase,
    } = makeStubs({
      keyResponse: { data: { id: 50, value: generatedPin } },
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

    expect(selectEmailTemplateAndSendUseCase.execute).toHaveBeenCalled();
    expect(postEmailTemplateSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'staff@test.com',
        content: expect.objectContaining({
          passwordApp: generatedPin,
        }),
      }),
    );
  });

  it('uses dto value in email when PIN key has null value (queued provisioning)', async () => {
    const dtoPin = '5555';
    const { useCase, postEmailTemplateSendUseCase } = makeStubs({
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
      value: dtoPin,
    });

    expect(postEmailTemplateSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          passwordApp: dtoPin,
        }),
      }),
    );
  });

  it('sends empty passwordApp for PIN when key value is null and dto has no pin', async () => {
    const { useCase, postEmailTemplateSendUseCase } = makeStubs({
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

    expect(postEmailTemplateSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          passwordApp: '',
        }),
      }),
    );
  });

  it('routes Hotel + PIN_CODE_ONLINE to HOTEL/SEND_PIN_CODES template', async () => {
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
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      email: 'guest@hotel.com',
    });

    expect(selectEmailTemplateAndSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        extension: 'HOTEL',
        action: 'SEND_PIN_CODES',
      }),
    );
  });

  it('logs error and continues when selected template has no language', async () => {
    const { useCase } = makeStubs({
      templateResponse: { template: { id: 1, language: null } } as any,
    });
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await expect(
      useCase.execute({
        ...BASE_DTO,
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
        email: 'staff@test.com',
      }),
    ).resolves.toBeDefined();

    expect(mockLogger.error).toHaveBeenCalled();
  });

  it('does not select template when owner extension is unknown (PIN with email)', async () => {
    const {
      useCase,
      selectEmailTemplateAndSendUseCase,
      postEmailTemplateSendUseCase,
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

  it('falls back hotelName to subdomain and empty roomNumber when space info missing', async () => {
    const { useCase, postEmailTemplateSendUseCase } = makeStubs({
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

    expect(postEmailTemplateSendUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          hotelName: 'tenant-subdomain',
          roomNumber: '',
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

  it('logs debug when invalidatePreviousAccessCredentials is true', async () => {
    const { useCase } = makeStubs();
    (RepositoryUtils.save as jest.Mock).mockResolvedValue({ id: 99, keys: [] });

    await useCase.execute({
      ...BASE_DTO,
      invalidatePreviousAccessCredentials: true,
    });

    expect(mockLogger.debug).toHaveBeenCalledWith(
      'CreateAccessCredentialUseCase',
      'Previous access-credentials invalidation not implemented',
    );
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

    await useCase.execute({
      accessPolicyId: 1,
      type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    });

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
    expect(createAccessKeyUseCase.execute).toHaveBeenCalledTimes(2);
    expect(createAccessKeyUseCase.execute).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({ lockSlotId: 10, value: upsmJson }),
    );
    expect(createAccessKeyUseCase.execute).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ lockSlotId: 11, value: upsmJson }),
    );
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
