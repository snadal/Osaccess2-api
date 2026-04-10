import { NotFoundException } from '@nestjs/common';

import { ListBuildingsUseCase } from './list-buildings.use-case';

/**
 * Unit tests for ListBuildingsUseCase.
 *
 * Focus areas:
 *  1. Happy path: returns paginated list
 *  2. IDs filter: throws NotFoundException when requested IDs not all found
 *  3. Floors relation: conditional leftJoinAndSelect based on includeDeleted
 *  4. Nested children: added when includeNestedChildren + FLOORS relation both set
 */

// ---- mock RepositoryUtils ----

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyRelations: jest.fn(),
    getEntitiesByQueryBuilder: jest.fn(),
    applySorting: jest.fn(),
    applyPagination: jest.fn(),
  },
  ValidationUtils: { validateRequiredFields: jest.fn() },
  buildListResponse: jest
    .fn()
    .mockImplementation(({ data, total, page, limit }) => ({
      data,
      meta: { total, page, limit },
    })),
}));

// eslint-disable-next-line simple-import-sort/imports
import { RepositoryUtils, buildListResponse } from 'src/shared/common/utils';
import { BUILDING_ENTITY_INCLUDE_ENUM } from '../../entities/building.entity';

// ---- helpers ----

const mockQueryBuilder = {
  andWhere: jest.fn().mockReturnThis(),
  leftJoinAndSelect: jest.fn().mockReturnThis(),
  where: jest.fn().mockReturnThis(),
};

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

function makeUseCase(repo?: any) {
  return new ListBuildingsUseCase(
    makeRepositoryService(repo) as any,
    mockLogger,
  );
}

// ---- tests ----

describe('ListBuildingsUseCase', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);
    (buildListResponse as jest.Mock).mockImplementation(
      ({ data, total, page, limit }) => ({
        data,
        meta: { total, page, limit },
      }),
    );
  });

  it('returns empty list when no buildings exist', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);

    const useCase = makeUseCase();
    const result = await useCase.execute({} as any);

    expect(result.data).toEqual([]);
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({ data: [], total: 0 }),
    );
  });

  it('returns buildings from repository', async () => {
    const buildings = [{ id: 1 }, { id: 2 }];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      buildings,
      2,
    ]);

    const useCase = makeUseCase();
    const result = await useCase.execute({} as any);

    expect(result.data).toEqual(buildings);
  });

  it('applies andWhere filter when ids are provided', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [{ id: 1 }, { id: 2 }],
      2,
    ]);

    const useCase = makeUseCase();
    await useCase.execute({ ids: [1, 2] } as any);

    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
      'building.id IN (:...ids)',
      { ids: [1, 2] },
    );
  });

  it('throws NotFoundException when some requested IDs are missing', async () => {
    // Only 1 found, but 2 were requested
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [{ id: 1 }],
      1,
    ]);

    const useCase = makeUseCase();
    await expect(useCase.execute({ ids: [1, 2] } as any)).rejects.toThrow(
      NotFoundException,
    );
    await expect(useCase.execute({ ids: [1, 2] } as any)).rejects.toThrow(
      /Missing IDs: 2/,
    );
  });

  it('does NOT throw when all requested IDs are found', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [{ id: 1 }, { id: 2 }],
      2,
    ]);

    const useCase = makeUseCase();
    await expect(
      useCase.execute({ ids: [1, 2] } as any),
    ).resolves.toBeDefined();
  });

  it('adds floors leftJoinAndSelect with active filter when includeDeleted is false', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);

    const useCase = makeUseCase();
    await useCase.execute({
      includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
      includeDeleted: false,
    } as any);

    expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'building.floors',
      'floors',
      'floors.isActive = :floorsActive',
      { floorsActive: true },
    );
  });

  it('adds floors leftJoinAndSelect without active filter when includeDeleted is true', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);

    const useCase = makeUseCase();
    await useCase.execute({
      includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
      includeDeleted: true,
    } as any);

    // Called with just 2 args (no condition)
    expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'building.floors',
      'floors',
    );
  });

  it('adds nested children joins when includeNestedChildren + FLOORS are set', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);

    const useCase = makeUseCase();
    await useCase.execute({
      includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
      includeNestedChildren: true,
      includeDeleted: false,
    } as any);

    const calls = mockQueryBuilder.leftJoinAndSelect.mock.calls.map(c => c[0]);
    expect(calls).toContain('floors.spaces');
    expect(calls).toContain('spaces.subSpaces');
    expect(calls).toContain('subSpaces.lockSlots');
    expect(calls).toContain('lockSlots.lock');
  });

  it('does NOT add nested children when FLOORS relation is not included', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);

    const useCase = makeUseCase();
    await useCase.execute({ includeNestedChildren: true } as any); // no FLOORS in relations

    const calls = mockQueryBuilder.leftJoinAndSelect.mock.calls.map(c => c[0]);
    expect(calls).not.toContain('floors.spaces');
  });
});
