import {
  BadRequestException,
  ConflictException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';

import { GenerateHotelManagementCheckInUseCase } from './generate-hotel-management-check-in.use-case';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeUseCase({
  tenant = { infrastructureCodeDigitsForRoomSpaces: 4 },
  existingGuest = null,
  createCredentialFails = false,
}: {
  tenant?: any;
  existingGuest?: any;
  createCredentialFails?: boolean;
} = {}) {
  const requestContext = { tenant } as any;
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

  const useCase = new GenerateHotelManagementCheckInUseCase(
    requestContext,
    mockLogger,
    getUserUseCase as any,
    createUserUseCase as any,
    listSpacesUseCase as any,
    listSubSpacesUseCase as any,
    createAccessPolicyUseCase as any,
    createAccessCredentialUseCase as any,
    listUsersUseCase as any,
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
  };
}

function validDto() {
  return {
    userCreatorId: 1,
    email: 'guest@test.com',
    validFrom: new Date('2026-01-01T10:00:00.000Z'),
    validTo: new Date('2026-01-02T10:00:00.000Z'),
    spaceIds: [10],
    accessCredentialTypes: ['MOBILE_ACCESS_KEY'],
  } as any;
}

describe('GenerateHotelManagementCheckInUseCase', () => {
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
        extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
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
      extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT,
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
        extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT],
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
});

