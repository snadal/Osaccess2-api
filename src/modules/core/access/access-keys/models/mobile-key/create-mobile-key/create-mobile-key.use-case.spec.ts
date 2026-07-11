import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { CreateMobileKeyUseCase } from './create-mobile-key.use-case';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

function makeUseCase({
  tenant = { subdomain: 'hotel' },
  accessCredential = {
    id: 5,
    validFrom: new Date('2025-03-20'),
    validTo: new Date('2025-03-22'),
  },
  ownerUser = { id: 2, omnilockUsername: null, omnilockPassword: null },
  lockSlot = {
    id: 99,
    isActive: true,
    lockId: 7,
    lock: { id: 7, externalId: '12345' },
  },
  getCredentialThrows = false,
  getUserThrows = false,
}: {
  tenant?: any;
  accessCredential?: any;
  ownerUser?: any;
  lockSlot?: any;
  getCredentialThrows?: boolean;
  getUserThrows?: boolean;
} = {}) {
  return new CreateMobileKeyUseCase(
    { tenant } as any,
    {
      execute: getCredentialThrows
        ? jest.fn().mockRejectedValue(new Error('not found'))
        : jest.fn().mockResolvedValue({ data: accessCredential }),
    } as any,
    {
      execute: getUserThrows
        ? jest.fn().mockRejectedValue(new Error('not found'))
        : jest.fn().mockResolvedValue({ data: ownerUser }),
    } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    {
      execute: jest.fn().mockResolvedValue({ data: lockSlot }),
    } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    mockLogger,
  );
}

describe('CreateMobileKeyUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws BadRequestException when required fields are missing', async () => {
    const useCase = makeUseCase();

    await expect(
      useCase.execute({
        accessCredentialId: 0,
        lockSlotId: 0,
        userId: 0,
      } as any),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws BadRequestException when tenant is missing', async () => {
    const useCase = makeUseCase({ tenant: null });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, userId: 2 }),
    ).rejects.toThrow('Tenant not found');
  });

  it('throws NotFoundException when access credential cannot be loaded', async () => {
    const useCase = makeUseCase({ getCredentialThrows: true });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, userId: 2 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws NotFoundException when owner user cannot be loaded', async () => {
    const useCase = makeUseCase({ getUserThrows: true });

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, userId: 2 }),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws UnprocessableEntityException when lock slot is invalid', async () => {
    const useCase = new CreateMobileKeyUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            id: 5,
            validFrom: new Date('2025-03-20'),
            validTo: new Date('2025-03-22'),
          },
        }),
      } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            id: 2,
            omnilockUsername: 'hotel-user-2',
            omnilockPassword: '123456',
          },
        }),
      } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: { id: 99, isActive: false, lockId: null, lock: null },
        }),
      } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: { access_token: 'token', errcode: undefined },
        }),
      } as any,
      mockLogger,
    );

    await expect(
      useCase.execute({ accessCredentialId: 5, lockSlotId: 99, userId: 2 }),
    ).rejects.toThrow(UnprocessableEntityException);
  });
});
