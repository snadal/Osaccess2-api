import { BadRequestException, NotFoundException } from '@nestjs/common';

import { DeleteKeycardOfflineUseCase } from './delete-keycard-offline.use-case';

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
} as any;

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

  return new DeleteKeycardOfflineUseCase(
    {
      getRepository: jest.fn().mockResolvedValue({ metadata: {} }),
    } as any,
    mockLogger,
  );
}

describe('DeleteKeycardOfflineUseCase', () => {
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
  });

  it('validates keycard offline for local invalidation without writing to DB', async () => {
    const useCase = makeUseCase(makeAccessKey());

    const result = await useCase.execute({ id: 10 });

    expect(RepositoryUtils.update).not.toHaveBeenCalled();
    expect(result.data.message).toBe(
      'Keycard data on card deleted successfully',
    );
  });
});
