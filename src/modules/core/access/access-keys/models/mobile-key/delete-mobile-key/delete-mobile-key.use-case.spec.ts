import {
  BadRequestException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { DeleteMobileKeyUseCase } from './delete-mobile-key.use-case';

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

describe('DeleteMobileKeyUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when access key is not found', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(null);

    const useCase = new DeleteMobileKeyUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws UnprocessableEntityException when externalId is missing', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      accessCredentialId: 5,
    });

    const useCase = new DeleteMobileKeyUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      UnprocessableEntityException,
    );
  });

  it('throws UnprocessableEntityException when owner lacks Omnilock credentials', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      externalId: '9001',
      accessCredentialId: 5,
    });

    const useCase = new DeleteMobileKeyUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: { accessPolicy: { ownerId: 2 } },
        }),
      } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: { id: 2, omnilockUsername: null, omnilockPassword: null },
        }),
      } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      /Omnilock access-credentials/,
    );
  });

  it('deletes mobile key on Omnilock', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      externalId: '9001',
      accessCredentialId: 5,
    });

    const omnilockDeleteKeyUseCase = {
      execute: jest.fn().mockResolvedValue({ data: { success: true } }),
    };

    const useCase = new DeleteMobileKeyUseCase(
      { tenant: { subdomain: 'hotel' } } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      {
        execute: jest.fn().mockResolvedValue({
          data: { accessPolicy: { ownerId: 2 } },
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
      {
        execute: jest.fn().mockResolvedValue({
          data: { access_token: 'token', errcode: undefined },
        }),
      } as any,
      omnilockDeleteKeyUseCase as any,
      mockLogger,
    );

    const result = await useCase.execute({ id: 10 });

    expect(omnilockDeleteKeyUseCase.execute).toHaveBeenCalledWith({
      token: 'token',
      key: 9001,
    });
    expect(result.data.message).toBe('Mobile access-key deleted successfully');
  });

  it('throws BadRequestException when tenant is missing', async () => {
    (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue({
      id: 10,
      externalId: '9001',
    });

    const useCase = new DeleteMobileKeyUseCase(
      { tenant: null } as any,
      {
        getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
      } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      { execute: jest.fn() } as any,
      mockLogger,
    );

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      BadRequestException,
    );
  });
});
