import {
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

import { HotelGenerateUserAccessCredentialsUseCase } from './hotel-generate-user-access-credentials.use-case';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makePolicy(overrides: Partial<any> = {}): any {
  return {
    id: 20,
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    ownerId: 1,
    ...overrides,
  };
}

function makeHotelUser(overrides: Partial<any> = {}): any {
  return {
    id: 1,
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
    accessProfileId: null,
    accessProfile: null,
    ownedAccessPolicies: [makePolicy()],
    ...overrides,
  };
}

function makeUseCase({
  hotelUser = makeHotelUser(),
  userNotFound = false,
}: {
  hotelUser?: any;
  userNotFound?: boolean;
} = {}) {
  const getUserUseCase = {
    execute: jest.fn().mockImplementation(async () => {
      if (userNotFound) {
        throw new NotFoundException('User not found');
      }
      return { data: hotelUser };
    }),
  };

  const createAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: makePolicy({ id: 21 }) }),
  };

  const updateAccessPolicyUseCase = {
    execute: jest.fn().mockResolvedValue({ data: makePolicy({ id: 22 }) }),
  };

  const createAccessCredentialUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: {
        id: 100,
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_KEY,
      },
    }),
  };

  const useCase = new HotelGenerateUserAccessCredentialsUseCase(
    mockLogger,
    getUserUseCase as any,
    createAccessPolicyUseCase as any,
    updateAccessPolicyUseCase as any,
    createAccessCredentialUseCase as any,
  );

  return {
    useCase,
    createAccessCredentialUseCase,
    createAccessPolicyUseCase,
    updateAccessPolicyUseCase,
  };
}

describe('HotelGenerateUserAccessCredentialsUseCase — input validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws UnprocessableEntityException when no credential type is selected', async () => {
    const { useCase } = makeUseCase();

    await expect(
      useCase.execute(1, {
        createMobileKey: false,
        createPinCodeOnline: false,
        createPinCodeOffline: false,
        createKeycardOffline: false,
        createKeycardOnline: false,
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws UnprocessableEntityException when createKeycardOnline=true but keycardUid missing', async () => {
    const { useCase } = makeUseCase();

    await expect(
      useCase.execute(1, { createKeycardOnline: true }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws NotFoundException when hotel user is not found', async () => {
    const { useCase } = makeUseCase({ userNotFound: true });

    await expect(useCase.execute(1, { createMobileKey: true })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws UnprocessableEntityException when user is not HOTEL extension', async () => {
    const { useCase } = makeUseCase({
      hotelUser: makeHotelUser({
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
      }),
    });

    await expect(useCase.execute(1, { createMobileKey: true })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});

describe('HotelGenerateUserAccessCredentialsUseCase — credential creation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('creates PIN_CODE_OFFLINE credential when createPinCodeOffline=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();

    await useCase.execute(1, { createPinCodeOffline: true });

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
      }),
    );
  });

  it('creates PIN_CODE_ONLINE credential when deprecated createPinCode=true', async () => {
    const { useCase, createAccessCredentialUseCase } = makeUseCase();

    await useCase.execute(1, { createPinCode: true });

    expect(createAccessCredentialUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_ONLINE,
      }),
    );
  });
});
