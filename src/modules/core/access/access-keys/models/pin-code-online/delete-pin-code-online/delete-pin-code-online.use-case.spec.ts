import {
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { DeletePinCodeOnlineUseCase } from './delete-pin-code-online.use-case';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: { getEntityByFieldName: jest.fn() },
  ValidationUtils: { validateRequiredFields: jest.fn() },
}));

import { RepositoryUtils } from 'src/shared/common/utils';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
} as any;

function makeUseCase({
  tenant = { subdomain: 'hotel' },
  key = { id: 10, externalId: '9001', lockSlotId: 99 },
  lockSlot = {
    id: 99,
    lockId: 7,
    lock: { id: 7, externalId: '12345' },
  },
  deleteThrows = false,
}: {
  tenant?: any;
  key?: any;
  lockSlot?: any;
  deleteThrows?: boolean;
} = {}) {
  (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);

  return {
    useCase: new DeletePinCodeOnlineUseCase(
      { tenant } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      {
        execute: jest.fn().mockResolvedValue({ data: lockSlot }),
      } as any,
      {
        execute: deleteThrows
          ? jest.fn().mockRejectedValue(new Error('omnilock failed'))
          : jest.fn().mockResolvedValue({}),
      } as any,
      mockLogger,
    ),
    omnilockDeletePasswordUseCase: {
      execute: deleteThrows
        ? jest.fn().mockRejectedValue(new Error('omnilock failed'))
        : jest.fn().mockResolvedValue({}),
    },
  };
}

describe('DeletePinCodeOnlineUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when access key is not found', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(null);

    const useCase = new DeletePinCodeOnlineUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws BadRequestException when tenant is missing', async () => {
    const { useCase } = makeUseCase({ tenant: null });

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      'Tenant not found',
    );
  });

  it('throws UnprocessableEntityException when externalId is missing', async () => {
    const { useCase } = makeUseCase({ key: { id: 10, lockSlotId: 99 } });

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('deletes pin code on Omnilock', async () => {
    const omnilockDeletePasswordUseCase = {
      execute: jest.fn().mockResolvedValue({}),
    };
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      externalId: '9001',
      lockSlotId: 99,
    });

    const useCase = new DeletePinCodeOnlineUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            id: 99,
            lockId: 7,
            lock: { id: 7, externalId: '12345' },
          },
        }),
      } as any,
      omnilockDeletePasswordUseCase as any,
      mockLogger,
    );

    const result = await useCase.execute({ id: 10 });

    expect(omnilockDeletePasswordUseCase.execute).toHaveBeenCalledWith({
      ID: 12345,
      passID: 9001,
      type: 2,
    });
    expect(result.data.message).toBe('Pin code deleted successfully');
  });

  it('throws UnprocessableEntityException when Omnilock delete fails', async () => {
    const { useCase } = makeUseCase({ deleteThrows: true });

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});
