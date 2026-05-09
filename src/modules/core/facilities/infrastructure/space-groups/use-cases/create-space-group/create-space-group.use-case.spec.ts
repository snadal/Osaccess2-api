import { ConflictException } from '@nestjs/common';

import { CreateSpaceGroupUseCase } from './create-space-group.use-case';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    checkConflictByFieldName: jest.fn(),
    save: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
}));

import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

function makeRepository() {
  return {
    create: jest.fn().mockImplementation((dto: any) => ({ ...dto })),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo: any) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

describe('CreateSpaceGroupUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.checkConflictByFieldName as jest.Mock).mockResolvedValue(
      undefined,
    );
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(undefined);
  });

  it('delegates required field validation', async () => {
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new Error('name is required');
    });

    const repo = makeRepository();
    const useCase = new CreateSpaceGroupUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
    );

    await expect(useCase.execute({} as any)).rejects.toThrow(
      'name is required',
    );
  });

  it('throws ConflictException when name already exists', async () => {
    (
      RepositoryUtils.checkConflictByFieldName as jest.Mock
    ).mockRejectedValueOnce(new ConflictException('Conflict'));

    const repo = makeRepository();
    const useCase = new CreateSpaceGroupUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
    );

    await expect(useCase.execute({ name: 'Grupo A' } as any)).rejects.toThrow(
      ConflictException,
    );
  });

  it('returns saved space group on success', async () => {
    const savedSpaceGroup = { id: 1, name: 'Grupo A', isActive: true };
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(savedSpaceGroup);

    const repo = makeRepository();
    const useCase = new CreateSpaceGroupUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
    );

    const result = await useCase.execute({ name: 'Grupo A' } as any);

    expect(result).toEqual({ data: savedSpaceGroup });
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });
});
