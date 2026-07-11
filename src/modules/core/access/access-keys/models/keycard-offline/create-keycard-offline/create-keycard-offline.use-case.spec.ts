import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';

import { CreateKeycardOfflineUseCase } from './create-keycard-offline.use-case';

jest.mock('src/lib/cardosaccess/generate-card-upsm-params.lib', () => ({
  generateCardUpsmParams: jest.fn().mockReturnValue({
    useACR: '1',
    hotelInfo: 'hotel',
    signature: 'sig',
  }),
}));

import { generateCardUpsmParams } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

const VALID_FROM = new Date('2025-03-20T00:00:00.000Z');
const VALID_TO = new Date('2025-03-22T00:00:00.000Z');

function makeUseCase({
  tenant = { subdomain: 'hotel', name: 'Hotel' },
  accessCredential = {
    id: 5,
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
    validFrom: VALID_FROM,
    validTo: VALID_TO,
    accessPolicy: { ownerId: 2 },
  },
  lockSlot = {
    id: 99,
    isActive: true,
    lockId: 7,
    lock: { id: 7, externalId: '12345' },
  },
  getCredentialThrows = false,
}: {
  tenant?: any;
  accessCredential?: any;
  lockSlot?: any;
  getCredentialThrows?: boolean;
} = {}) {
  return new CreateKeycardOfflineUseCase(
    { tenant } as any,
    {
      execute: getCredentialThrows
        ? jest.fn().mockRejectedValue(new Error('not found'))
        : jest.fn().mockResolvedValue({ data: accessCredential }),
    } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: lockSlot }),
    } as any,
    mockLogger,
  );
}

describe('CreateKeycardOfflineUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (generateCardUpsmParams as jest.Mock).mockReturnValue({
      useACR: '1',
      hotelInfo: 'hotel',
      signature: 'sig',
    });
  });

  it('throws BadRequestException when required ids are missing', async () => {
    const useCase = makeUseCase();

    await expect(
      useCase.execute({ accessCredentialId: 0, lockSlotId: 0 } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when access credential cannot be loaded', async () => {
    const useCase = makeUseCase({ getCredentialThrows: true });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws BadRequestException when credential type is not KEYCARD_OFFLINE', async () => {
    const useCase = makeUseCase({
      accessCredential: {
        id: 5,
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.PIN_CODE_OFFLINE,
        validFrom: VALID_FROM,
        validTo: VALID_TO,
      },
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(/KEYCARD_OFFLINE/);
  });

  it('throws UnprocessableEntityException when lock slot is invalid', async () => {
    const useCase = makeUseCase({
      lockSlot: { id: 99, isActive: false, lockId: null, lock: null },
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99 }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('generates UPSM params and returns them', async () => {
    const useCase = makeUseCase();

    const result = await useCase.execute({
      accessCredentialId: 5,
      lockSlotId: 99,
    });

    expect(generateCardUpsmParams).toHaveBeenCalledWith(
      expect.objectContaining({
        allowLockOut: true,
        validFrom: VALID_FROM,
        validTo: VALID_TO,
      }),
    );
    expect(result.data).toEqual(
      expect.objectContaining({ useACR: '1', signature: 'sig' }),
    );
  });
});
