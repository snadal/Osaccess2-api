import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { CreateKeycardOnlineUseCase } from './create-keycard-online.use-case';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

const VALID_FROM = new Date('2025-03-20T00:00:00.000Z');
const VALID_TO = new Date('2025-03-22T00:00:00.000Z');

function makeUseCase({
  tenant = { subdomain: 'hotel' },
  accessCredential = {
    id: 5,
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
  return new CreateKeycardOnlineUseCase(
    { tenant } as any,
    {
      execute: getCredentialThrows
        ? jest.fn().mockRejectedValue(new Error('not found'))
        : jest.fn().mockResolvedValue({ data: accessCredential }),
    } as any,
    { execute: jest.fn().mockResolvedValue({ data: { id: 2 } }) } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: lockSlot }),
    } as any,
    { execute: jest.fn().mockResolvedValue({ data: { cardId: 5555 } }) } as any,
    mockLogger,
  );
}

describe('CreateKeycardOnlineUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when required fields are missing', async () => {
    const useCase = makeUseCase();

    await expect(
      useCase.execute({
        accessCredentialId: 0,
        lockSlotId: 0,
        cardNumber: '',
      } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when access credential cannot be loaded', async () => {
    const useCase = makeUseCase({ getCredentialThrows: true });

    await expect(
      useCase.execute({
        accessCredentialId: 5,
        lockSlotId: 99,
        cardNumber: '1234567890',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws UnprocessableEntityException when lock slot is invalid', async () => {
    const useCase = makeUseCase({
      lockSlot: { id: 99, isActive: false, lockId: null, lock: null },
    });

    await expect(
      useCase.execute({
        accessCredentialId: 5,
        lockSlotId: 99,
        cardNumber: '1234567890',
      }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('creates keycard on Omnilock and returns the response', async () => {
    const omnilockCreateCardUseCase = {
      execute: jest.fn().mockResolvedValue({ data: { cardId: 5555 } }),
    };
    const useCase = new CreateKeycardOnlineUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            id: 5,
            validFrom: VALID_FROM,
            validTo: VALID_TO,
            accessPolicy: { ownerId: 2 },
          },
        }),
      } as any,
      { execute: jest.fn().mockResolvedValue({ data: { id: 2 } }) } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            id: 99,
            isActive: true,
            lockId: 7,
            lock: { id: 7, externalId: '12345' },
          },
        }),
      } as any,
      omnilockCreateCardUseCase as any,
      mockLogger,
    );

    const result = await useCase.execute({
      accessCredentialId: 5,
      lockSlotId: 99,
      cardNumber: '1234567890',
    });

    expect(omnilockCreateCardUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        lockId: 12345,
        cardNumber: 1234567890,
        type: 2,
      }),
    );
    expect(result.data).toEqual({ cardId: 5555 });
  });

  it('sends Upkey the 4-byte reduction of a 7-byte UID', async () => {
    const omnilockCreateCardUseCase = {
      execute: jest.fn().mockResolvedValue({ data: { cardId: 5555 } }),
    };
    const useCase = new CreateKeycardOnlineUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            id: 5,
            validFrom: VALID_FROM,
            validTo: VALID_TO,
            accessPolicy: { ownerId: 2 },
          },
        }),
      } as any,
      { execute: jest.fn().mockResolvedValue({ data: { id: 2 } }) } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            id: 99,
            isActive: true,
            lockId: 7,
            lock: { id: 7, externalId: '12345' },
          },
        }),
      } as any,
      omnilockCreateCardUseCase as any,
      mockLogger,
    );

    await useCase.execute({
      accessCredentialId: 5,
      lockSlotId: 99,
      cardNumber: '1144738493519206',
    });

    expect(omnilockCreateCardUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        cardNumber: 860382856,
      }),
    );
  });
});
