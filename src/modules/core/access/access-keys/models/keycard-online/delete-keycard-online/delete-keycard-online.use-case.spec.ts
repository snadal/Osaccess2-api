import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { DeleteKeycardOnlineUseCase } from './delete-keycard-online.use-case';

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

describe('DeleteKeycardOnlineUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when access key is not found', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(null);

    const useCase = new DeleteKeycardOnlineUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws BadRequestException when Omnilock credentials cannot be retrieved', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      externalId: '5555',
      lockSlotId: 99,
    });

    const useCase = new DeleteKeycardOnlineUseCase(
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
      {
        execute: jest.fn().mockResolvedValue({ data: {} }),
      } as any,
      { execute: jest.fn() } as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      BadRequestException,
    );
  });

  it('deletes keycard on Omnilock', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      externalId: '5555',
      lockSlotId: 99,
    });

    const omnilockDeleteCardUseCase = {
      execute: jest.fn().mockResolvedValue({}),
    };

    const useCase = new DeleteKeycardOnlineUseCase(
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
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            omnilockClientId: 'client',
            omnilockMasterAccessToken: 'token',
          },
        }),
      } as any,
      omnilockDeleteCardUseCase as any,
      mockLogger,
    );

    const result = await useCase.execute({ id: 10 });

    expect(omnilockDeleteCardUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        ID: 12345,
        card: 5555,
        type: 2,
      }),
    );
    expect(result.data.message).toBe(
      'Keycard data on lock deleted successfully',
    );
  });

  it('treats invalid cardId as successful delete', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      externalId: '5555',
      lockSlotId: 99,
    });

    const omnilockDeleteCardUseCase = {
      execute: jest
        .fn()
        .mockRejectedValue(new Error('Invalid cardId for this lock')),
    };

    const useCase = new DeleteKeycardOnlineUseCase(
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
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            omnilockClientId: 'client',
            omnilockMasterAccessToken: 'token',
          },
        }),
      } as any,
      omnilockDeleteCardUseCase as any,
      mockLogger,
    );

    const result = await useCase.execute({ id: 10 });

    expect(result.data.message).toBe(
      'Keycard data on lock deleted successfully',
    );
  });

  it('throws UnprocessableEntityException for unexpected Omnilock errors', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      externalId: '5555',
      lockSlotId: 99,
    });

    const useCase = new DeleteKeycardOnlineUseCase(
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
      {
        execute: jest.fn().mockResolvedValue({
          data: {
            omnilockClientId: 'client',
            omnilockMasterAccessToken: 'token',
          },
        }),
      } as any,
      {
        execute: jest.fn().mockRejectedValue(new Error('network error')),
      } as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });
});
