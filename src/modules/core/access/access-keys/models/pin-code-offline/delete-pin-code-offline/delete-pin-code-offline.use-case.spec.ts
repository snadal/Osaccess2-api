import { BadRequestException, NotFoundException } from '@nestjs/common';

import { DeletePinCodeOfflineUseCase } from './delete-pin-code-offline.use-case';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    getEntityByFieldName: jest.fn(),
    update: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
}));

import { RepositoryUtils } from 'src/shared/common/utils';

const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  log: jest.fn(),
} as any;

function makeRepositoryService() {
  return {
    getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
  };
}

function makeAccessKey(overrides: Partial<any> = {}): any {
  return {
    id: 10,
    isActive: true,
    isInvalidated: false,
    ...overrides,
  };
}

function makeUseCase(key: any) {
  (RepositoryUtils.getEntityByFieldName as jest.Mock).mockResolvedValue(key);
  (RepositoryUtils.update as jest.Mock).mockResolvedValue(undefined);

  return new DeletePinCodeOfflineUseCase(
    makeRepositoryService() as any,
    mockLogger,
  );
}

describe('DeletePinCodeOfflineUseCase', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws NotFoundException when access key is not found', async () => {
    const useCase = makeUseCase(null);

    await expect(useCase.execute({ id: 99 })).rejects.toThrow(
      NotFoundException,
    );
  });

  it('throws BadRequestException when access key is already invalidated', async () => {
    const useCase = makeUseCase(makeAccessKey({ isInvalidated: true }));

    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      BadRequestException,
    );
    await expect(useCase.execute({ id: 10 })).rejects.toThrow(
      'AccessKey is already invalidated.',
    );
  });

  it('validates pin code offline for local invalidation without writing to DB', async () => {
    const useCase = makeUseCase(makeAccessKey());

    const result = await useCase.execute({ id: 10 });

    expect(RepositoryUtils.update).not.toHaveBeenCalled();
    expect(result.data.message).toBe('Pin code offline deleted successfully');
  });
});
