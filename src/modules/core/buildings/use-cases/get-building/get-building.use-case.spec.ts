import { BadRequestException, NotFoundException } from '@nestjs/common';

import { GetBuildingUseCase } from './get-building.use-case';

/**
 * Unit tests for GetBuildingUseCase.
 *
 * Strategy: mock RepositoryService + RepositoryUtils static accessCredentials so no real
 * DB or HTTP connections are made. The focus is on the business-logic branches:
 *  - Input validation (id or name required)
 *  - Not-found path
 *  - Happy path (found by id / found by name)
 */

// ---- mock RepositoryUtils ----

const mockQueryBuilder = {
  where: jest.fn().mockReturnThis(),
  andWhere: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  addSelect: jest.fn().mockReturnThis(),
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  orderBy: jest.fn().mockReturnThis(),
  skip: jest.fn().mockReturnThis(),
  take: jest.fn().mockReturnThis(),
};

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
    applySensitiveFields: jest.fn(),
    getEntityByQueryBuilder: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest.fn(),
}));

import { RepositoryUtils } from 'src/shared/common/utils';

// ---- helpers ----

function makeRepository() {
  return {
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    metadata: { columns: [], relations: [] },
  };
}

function makeRepositoryService(repo = makeRepository()) {
  return { getRepository: jest.fn().mockResolvedValue(repo) };
}

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

function makeUseCase(overrides: { repo?: any } = {}) {
  return new GetBuildingUseCase(
    makeRepositoryService(overrides.repo ?? makeRepository()) as any,
    mockLogger,
  );
}

// ---- tests ----

describe('GetBuildingUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws BadRequestException when neither id nor name is provided', async () => {
    const useCase = makeUseCase();
    await expect(useCase.execute({} as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('throws NotFoundException when entity is not found', async () => {
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      null,
    );

    const useCase = makeUseCase();
    await expect(useCase.execute({ id: 99 } as any)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('returns data when building is found by id', async () => {
    const building = { id: 1, name: 'Edificio A', isActive: true };
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      building,
    );

    const useCase = makeUseCase();
    const result = await useCase.execute({ id: 1 } as any);

    expect(result).toEqual({ data: building });
    expect(mockQueryBuilder.where).toHaveBeenCalledWith('building.id = :id', {
      id: 1,
    });
  });

  it('returns data when building is found by name', async () => {
    const building = { id: 2, name: 'Edificio B', isActive: true };
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      building,
    );

    const useCase = makeUseCase();
    const result = await useCase.execute({ name: 'Edificio B' } as any);

    expect(result).toEqual({ data: building });
    expect(mockQueryBuilder.where).toHaveBeenCalledWith(
      'building.name = :name',
      {
        name: 'Edificio B',
      },
    );
  });

  it('prefers id over name when both are provided', async () => {
    const building = { id: 3, name: 'Edificio C', isActive: true };
    (RepositoryUtils.getEntityByQueryBuilder as jest.Mock).mockResolvedValue(
      building,
    );

    const useCase = makeUseCase();
    await useCase.execute({ id: 3, name: 'other' } as any);

    expect(mockQueryBuilder.where).toHaveBeenCalledWith('building.id = :id', {
      id: 3,
    });
  });
});
