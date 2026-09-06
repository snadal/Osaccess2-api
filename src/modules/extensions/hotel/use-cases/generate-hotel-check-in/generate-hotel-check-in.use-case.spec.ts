import {
  BadRequestException,
  ConflictException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { KEYCARD_UID_BLACKLISTED_ERROR_CODE } from 'src/modules/core/access/access-keys/shared/keycard-offline-blacklist-error.util';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { GenerateHotelCheckInUseCase } from './generate-hotel-check-in.use-case';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeUseCase({
  infrastructureCodeDigits = 4,
  existingGuest = null,
  createCredentialFails = false,
  assertCardUidNotBlacklisted = jest.fn().mockResolvedValue([]),
}: {
  infrastructureCodeDigits?: number;
  existingGuest?: any;
  createCredentialFails?: boolean;
  assertCardUidNotBlacklisted?: jest.Mock;
} = {}) {
  const getUserUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { id: 1, name: 'Admin Creator' },
    }),
  };
  const createUserUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { id: 2, email: 'guest@test.com', name: 'Guest@0101' },
    }),
  };
  const listSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: [{ id: 10, code: '101' }] }),
  };
  const listSubSpacesUseCase = {
    execute: jest.fn().mockResolvedValue({ data: [] }),
  };
  const createAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: { id: 100 } }),
  };
  const updateAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { id: 100, checkInAt: new Date('2026-01-01T10:00:00.000Z') },
    }),
  };
  const createAccessCredentialUseCase = {
    execute: jest.fn().mockImplementation(async () => {
      if (createCredentialFails) {
        throw new Error('provider down');
      }
      return { data: { id: 300 } };
    }),
  };
  const listUsersUseCase = {
    execute: jest
      .fn()
      .mockResolvedValue({ data: existingGuest ? [existingGuest] : [] }),
  };
  const getSettingsUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { infrastructureCodeDigitsForRoomSpaces: infrastructureCodeDigits },
    }),
  };
  const resolveKeycardOfflineBlackListUidsService = {
    assertCardUidNotBlacklisted,
  };

  const useCase = new GenerateHotelCheckInUseCase(
    mockLogger,
    getUserUseCase as any,
    createUserUseCase as any,
    listSpacesUseCase as any,
    listSubSpacesUseCase as any,
    createAccessPolicyUseCase as any,
    updateAccessPolicyUseCase as any,
    createAccessCredentialUseCase as any,
    listUsersUseCase as any,
    getSettingsUseCase as any,
    resolveKeycardOfflineBlackListUidsService as any,
  );

  return {
    useCase,
    getUserUseCase,
    createUserUseCase,
    listSpacesUseCase,
    listSubSpacesUseCase,
    createAccessPolicyUseCase,
    createAccessCredentialUseCase,
    listUsersUseCase,
    resolveKeycardOfflineBlackListUidsService,
  };
}

function validDto() {
  return {
    userCreatorId: 1,
    email: 'guest@test.com',
    validFrom: new Date('2026-01-01T10:00:00.000Z'),
    validTo: new Date('2026-01-02T10:00:00.000Z'),
    spaceIds: [10],
    accessCredentialTypes: ['MOBILE_KEY'],
  } as any;
}

describe('GenerateHotelCheckInUseCase', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('throws when required fields are missing', async () => {
    const { useCase } = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws when validFrom is after/equal validTo', async () => {
    const { useCase } = makeUseCase();
    const dto = validDto();
    dto.validFrom = new Date('2026-01-03T10:00:00.000Z');
    dto.validTo = new Date('2026-01-02T10:00:00.000Z');

    await expect(useCase.execute(dto)).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('creates guest, policy and credentials in happy path', async () => {
    const {
      useCase,
      createUserUseCase,
      createAccessPolicyUseCase,
      createAccessCredentialUseCase,
    } = makeUseCase();

    const result = await useCase.execute(validDto());

    expect(createUserUseCase.execute).toHaveBeenCalledTimes(1);
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        ownerId: 2,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      }),
    );
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledTimes(1);
    expect(result).toHaveProperty('guestUser');
    expect(result).toHaveProperty('guestAccessPolicy');
    expect(result).toHaveProperty('accessCredentials');
  });

  it('reuses existing guest when create user conflicts by email', async () => {
    const existingGuest = {
      id: 99,
      email: 'guest@test.com',
      extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    };
    const {
      useCase,
      createUserUseCase,
      listUsersUseCase,
      createAccessPolicyUseCase,
    } = makeUseCase({ existingGuest });

    createUserUseCase.execute.mockRejectedValueOnce(
      new ConflictException('duplicate'),
    );

    await useCase.execute(validDto());

    expect(listUsersUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL],
      }),
    );
    expect(createAccessPolicyUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({ ownerId: existingGuest.id }),
    );
  });

  it('continues flow even when credential creation fails', async () => {
    const { useCase } = makeUseCase({ createCredentialFails: true });
    const result = await useCase.execute(validDto());

    expect(result.guestUser).toBeDefined();
    expect(result.guestAccessPolicy).toBeDefined();
    expect(result.accessCredentials).toHaveLength(0);
  });

  it('rethrows UnprocessableEntityException when KEYCARD_OFFLINE uid is blacklisted', async () => {
    const assertCardUidNotBlacklisted = jest.fn().mockRejectedValue(
      new UnprocessableEntityException({
        message:
          'The card UID is blocked on these locks from a prior KEYCARD_OFFLINE stay with overlapping validity.',
        extensions: {
          code: KEYCARD_UID_BLACKLISTED_ERROR_CODE,
          blockedUntil: '2026-01-05T10:00:00.000Z',
        },
      }),
    );
    const { useCase, createAccessPolicyUseCase, createUserUseCase } =
      makeUseCase({ assertCardUidNotBlacklisted });

    const dto = {
      ...validDto(),
      email: undefined,
      phoneNumber: undefined,
      accessCredentialTypes: ['KEYCARD_OFFLINE'],
      keycardUid: '3323628346',
      invalidateConflictingAccessPolicies: true,
    };

    await expect(useCase.execute(dto)).rejects.toThrow(
      UnprocessableEntityException,
    );
    expect(assertCardUidNotBlacklisted).toHaveBeenCalledWith(
      expect.objectContaining({
        keycardUid: '3323628346',
        spaceIds: [10],
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      }),
    );
    expect(createUserUseCase.execute).not.toHaveBeenCalled();
    expect(createAccessPolicyUseCase.execute).not.toHaveBeenCalled();
  });

  it('skips blacklist assertion when skipBlacklistAssert is true', async () => {
    const assertCardUidNotBlacklisted = jest.fn();
    const { useCase } = makeUseCase({ assertCardUidNotBlacklisted });
    const dto = {
      ...validDto(),
      accessCredentialTypes: ['KEYCARD_OFFLINE'],
      keycardUid: '3323628346',
      skipBlacklistAssert: true,
    };

    await useCase.execute(dto);

    expect(assertCardUidNotBlacklisted).not.toHaveBeenCalled();
  });

  it('creates keycard credentials without email or phone', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    const dto = {
      ...validDto(),
      email: undefined,
      phoneNumber: undefined,
      accessCredentialTypes: ['KEYCARD_OFFLINE'],
      keycardUid: '3323628346',
    };

    await useCase.execute(dto);

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'KEYCARD_OFFLINE',
        keycardUid: '3323628346',
      }),
    );
  });

  it('passes keycardUid when creating KEYCARD_ONLINE', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    const dto = {
      ...validDto(),
      email: undefined,
      phoneNumber: undefined,
      accessCredentialTypes: ['KEYCARD_ONLINE'],
      keycardUid: '3C65D3C2',
    };

    await useCase.execute(dto);

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'KEYCARD_ONLINE',
        value: '3C65D3C2',
      }),
    );
  });

  it('creates PIN_CODE_ONLINE with guest email', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    const dto = {
      ...validDto(),
      accessCredentialTypes: ['PIN_CODE_ONLINE'],
      email: 'guest@hotel.com',
    };

    await useCase.execute(dto);

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'PIN_CODE_ONLINE',
        email: 'guest@hotel.com',
      }),
    );
  });

  it('skips PIN_CODE_ONLINE when contact info is missing', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    const dto = {
      ...validDto(),
      email: undefined,
      phoneNumber: undefined,
      accessCredentialTypes: ['PIN_CODE_ONLINE'],
    };

    await useCase.execute(dto);

    expect(createAccessCredentialUseCase.execute).not.toHaveBeenCalled();
  });

  it('skips PIN_CODE_OFFLINE when contact info is missing', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    const dto = {
      ...validDto(),
      email: undefined,
      phoneNumber: undefined,
      accessCredentialTypes: ['PIN_CODE_OFFLINE'],
    };

    await useCase.execute(dto);

    expect(createAccessCredentialUseCase.execute).not.toHaveBeenCalled();
  });

  it('skips PIN_CODE_OFFLINE when only phone is provided', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    const dto = {
      ...validDto(),
      email: undefined,
      phoneNumber: '+34600111222',
      accessCredentialTypes: ['PIN_CODE_OFFLINE'],
    };

    await useCase.execute(dto);

    expect(createAccessCredentialUseCase.execute).not.toHaveBeenCalled();
  });

  it('creates mixed offline and online PIN types when contact is provided', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    const dto = {
      ...validDto(),
      accessCredentialTypes: ['PIN_CODE_OFFLINE', 'PIN_CODE_ONLINE'],
      email: 'guest@hotel.com',
    };

    await useCase.execute(dto);

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledTimes(2);
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'PIN_CODE_OFFLINE',
        email: 'guest@hotel.com',
      }),
    );
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'PIN_CODE_ONLINE',
        email: 'guest@hotel.com',
      }),
    );
  });

  it('forwards acceptStartedAt to every created credential', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();
    const acceptStartedAt = 1_800_000_000_000;
    const dto = {
      ...validDto(),
      accessCredentialTypes: ['PIN_CODE_ONLINE', 'KEYCARD_OFFLINE'],
      keycardUid: '3323628346',
      email: 'guest@hotel.com',
      acceptStartedAt,
    };

    await useCase.execute(dto);

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledTimes(2);
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'PIN_CODE_ONLINE',
        acceptStartedAt,
      }),
    );
    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'KEYCARD_OFFLINE',
        acceptStartedAt,
      }),
    );
  });
});
