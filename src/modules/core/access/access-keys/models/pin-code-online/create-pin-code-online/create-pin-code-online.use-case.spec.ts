import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { CreatePinCodeOnlineUseCase } from './create-pin-code-online.use-case';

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
  ownerUser = { id: 2, name: 'Owner' },
  lockSlot = {
    id: 99,
    isActive: true,
    lockId: 7,
    lock: { id: 7, externalId: '12345' },
  },
  getCredentialThrows = false,
  passwordResponse = { data: { keyboardPwdId: 9001 } },
}: {
  tenant?: any;
  accessCredential?: any;
  ownerUser?: any;
  lockSlot?: any;
  getCredentialThrows?: boolean;
  passwordResponse?: any;
} = {}) {
  return new CreatePinCodeOnlineUseCase(
    { tenant } as any,
    {
      execute: getCredentialThrows
        ? jest.fn().mockRejectedValue(new Error('not found'))
        : jest.fn().mockResolvedValue({ data: accessCredential }),
    } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: ownerUser }),
    } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: lockSlot }),
    } as any,
    { execute: jest.fn() } as any,
    {
      execute: jest.fn().mockResolvedValue(passwordResponse),
    } as any,
    mockLogger,
  );
}

describe('CreatePinCodeOnlineUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when required fields are missing', async () => {
    const useCase = makeUseCase();

    await expect(
      useCase.execute({
        accessCredentialId: 0,
        lockSlotId: 0,
        pinCode: '',
      } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when tenant is missing', async () => {
    const useCase = makeUseCase({ tenant: null });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, pinCode: 1234 }),
    ).rejects.toThrow('Tenant not found');
  });

  it('throws NotFoundException when access credential cannot be loaded', async () => {
    const useCase = makeUseCase({ getCredentialThrows: true });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, pinCode: 1234 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws UnprocessableEntityException when lock slot is invalid', async () => {
    const useCase = makeUseCase({
      lockSlot: { id: 99, isActive: false, lockId: null, lock: null },
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, pinCode: 1234 }),
    ).rejects.toThrow(UnprocessableEntityException);
  });

  it('throws BadRequestException when validFrom/validTo are missing', async () => {
    const useCase = makeUseCase({
      accessCredential: {
        id: 5,
        validFrom: null,
        validTo: null,
        accessPolicy: { ownerId: 2 },
      },
    });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, pinCode: 1234 }),
    ).rejects.toThrow(BadRequestException);
    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, pinCode: 1234 }),
    ).rejects.toThrow(/pin code online/);
  });

  it('creates pin code on Omnilock and returns the response', async () => {
    const omnilockCreatePasswordUseCase = {
      execute: jest.fn().mockResolvedValue({ data: { keyboardPwdId: 9001 } }),
    };
    const useCase = new CreatePinCodeOnlineUseCase(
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
      { execute: jest.fn() } as any,
      omnilockCreatePasswordUseCase as any,
      mockLogger,
    );

    const result = await useCase.execute({
      accessCredentialId: 5,
      lockSlotId: 99,
      pinCode: 4829103,
    });

    expect(omnilockCreatePasswordUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        ID: 12345,
        password: '4829103',
        type: 2,
      }),
    );
    expect(result.data).toEqual({ keyboardPwdId: 9001 });
  });
});
