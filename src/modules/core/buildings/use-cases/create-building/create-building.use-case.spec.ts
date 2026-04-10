import { ConflictException } from '@nestjs/common';

import { CreateBuildingUseCase } from './create-building.use-case';

/**
 * Unit tests for CreateBuildingUseCase.
 *
 * Business rules under test:
 *  1. `name` is required (ValidationUtils raises BadRequestException)
 *  2. Duplicate name raises ConflictException (checkConflictByFieldName)
 *  3. More than 5 active buildings raises ConflictException
 *  4. Happy path: creates and returns the saved building
 */

// ---- mock RepositoryUtils / ValidationUtils ----

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    checkConflictByFieldName: jest.fn(),
    save: jest.fn(),
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
  },
  ValidationUtils: {
    validateRequiredFields: jest.fn(),
  },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

// ---- helpers ----

function makeRepository(activeCount = 0) {
  return {
    createQueryBuilder: jest.fn().mockReturnValue({
      where: jest.fn().mockReturnThis(),
    }),
    count: jest.fn().mockResolvedValue(activeCount),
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

// ---- tests ----

describe('CreateBuildingUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default: no conflict, save resolves
    (RepositoryUtils.checkConflictByFieldName as jest.Mock).mockResolvedValue(
      undefined,
    );
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(undefined);
  });

  it('delegates name validation to ValidationUtils', async () => {
    // ValidationUtils.validateRequiredFields throws when name is missing
    (
      ValidationUtils.validateRequiredFields as jest.Mock
    ).mockImplementationOnce(() => {
      throw new Error('Name is required');
    });

    const repo = makeRepository();
    const useCase = new CreateBuildingUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
    );

    await expect(useCase.execute({} as any)).rejects.toThrow(
      'Name is required',
    );
    expect(ValidationUtils.validateRequiredFields).toHaveBeenCalledWith({
      name: undefined,
    });
  });

  it('throws ConflictException when name already exists', async () => {
    (
      RepositoryUtils.checkConflictByFieldName as jest.Mock
    ).mockRejectedValueOnce(
      new ConflictException('Building with name "Edificio A" already exists.'),
    );

    const repo = makeRepository();
    const useCase = new CreateBuildingUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
    );

    await expect(
      useCase.execute({ name: 'Edificio A' } as any),
    ).rejects.toThrow(ConflictException);
  });

  it('throws ConflictException when 5 active buildings already exist', async () => {
    const repo = makeRepository(5); // count returns 5
    const useCase = new CreateBuildingUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
    );

    await expect(
      useCase.execute({ name: 'Edificio F' } as any),
    ).rejects.toThrow(ConflictException);
    await expect(
      useCase.execute({ name: 'Edificio F' } as any),
    ).rejects.toThrow(/Maximum number of active buildings/);
  });

  it('returns the saved building on success', async () => {
    const savedBuilding = { id: 1, name: 'Edificio A', isActive: true };
    (RepositoryUtils.save as jest.Mock).mockResolvedValue(savedBuilding);

    const repo = makeRepository(2); // 2 active — under limit
    const useCase = new CreateBuildingUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
    );

    const result = await useCase.execute({ name: 'Edificio A' } as any);

    expect(result).toEqual({ data: savedBuilding });
    expect(RepositoryUtils.save).toHaveBeenCalledTimes(1);
  });

  it('does not save when conflict check throws', async () => {
    (
      RepositoryUtils.checkConflictByFieldName as jest.Mock
    ).mockRejectedValueOnce(new ConflictException('Conflict'));

    const repo = makeRepository();
    const useCase = new CreateBuildingUseCase(
      makeRepositoryService(repo) as any,
      mockLogger,
    );

    await expect(useCase.execute({ name: 'Dup' } as any)).rejects.toThrow();
    expect(RepositoryUtils.save).not.toHaveBeenCalled();
  });
});
