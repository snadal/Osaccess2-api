import { NotFoundException } from '@nestjs/common';

import { ListBuildingsUseCase } from './list-buildings.use-case';

/**
 * Unit tests for ListBuildingsUseCase.
 *
 * Focus areas:
 *  1. Happy path: returns paginated list
 *  2. IDs filter: throws NotFoundException when requested IDs not all found
 *  3. Floors relation: deferred via applyRelations; inactive floors filtered in memory
 *  4. Nested children: batch-loaded when includeNestedChildren + FLOORS are set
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

function makeRelationQueryBuilder() {
  return {
    relation: jest.fn().mockReturnValue({
      of: jest.fn().mockReturnValue({
        loadMany: jest.fn().mockResolvedValue(undefined),
        loadOne: jest.fn().mockResolvedValue(undefined),
      }),
    }),
  };
}

function makeRepository() {
  return {
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    metadata: { columns: [], relations: [] },
    target: class Target {},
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

  it('loads floors via applyRelations (no list-query joins)', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [],
      0,
    ]);

    const useCase = makeUseCase();
    await useCase.execute({
      includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
      includeDeleted: false,
    } as any);

    expect(RepositoryUtils.applyRelations).toHaveBeenCalledWith(
      expect.objectContaining({
        relations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
      }),
    );
    expect(mockQueryBuilder.leftJoinAndSelect).not.toHaveBeenCalled();
  });

  it('filters inactive floors in memory when includeDeleted is false', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 1,
          floors: [
            { id: 10, isActive: true },
            { id: 11, isActive: false },
          ],
        },
      ],
      1,
    ]);

    const useCase = makeUseCase();
    const result = await useCase.execute({
      includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
      includeDeleted: false,
    } as any);

    expect(result.data[0].floors).toEqual([{ id: 10, isActive: true }]);
  });

  it('keeps inactive floors when includeDeleted is true', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 1,
          floors: [
            { id: 10, isActive: true },
            { id: 11, isActive: false },
          ],
        },
      ],
      1,
    ]);

    const useCase = makeUseCase();
    const result = await useCase.execute({
      includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
      includeDeleted: true,
    } as any);

    expect(result.data[0].floors).toHaveLength(2);
  });

  it('batch-loads nested children when includeNestedChildren + FLOORS are set', async () => {
    const floor: any = { id: 10, isActive: true };
    const space: any = { id: 20, isActive: true };
    const subSpace: any = { id: 30, isActive: true };
    const lockSlot: any = { id: 40, isActive: true };

    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [{ id: 1, floors: [floor] }],
      1,
    ]);

    const relationQb = {
      relation: jest
        .fn()
        .mockImplementation((_target: unknown, relation: string) => ({
          of: jest.fn().mockImplementation(() => ({
            loadMany: jest.fn().mockImplementation(async () => {
              if (relation === 'spaces') {
                floor.spaces = [space];
              }
              if (relation === 'subSpaces') {
                space.subSpaces = [subSpace];
              }
              if (relation === 'lockSlots') {
                subSpace.lockSlots = [lockSlot];
              }
            }),
            loadOne: jest.fn().mockResolvedValue(undefined),
          })),
        })),
    };

    const buildingRepo = makeRepository();
    const nestedRepo = {
      ...makeRepository(),
      createQueryBuilder: jest.fn().mockReturnValue(relationQb),
    };
    const repositoryService = {
      getRepository: jest
        .fn()
        .mockResolvedValueOnce(buildingRepo)
        .mockResolvedValue(nestedRepo),
    };

    const useCase = new ListBuildingsUseCase(
      repositoryService as any,
      mockLogger,
    );

    await useCase.execute({
      includeRelations: [BUILDING_ENTITY_INCLUDE_ENUM.FLOORS],
      includeNestedChildren: true,
      includeDeleted: false,
    } as any);

    const relationNames = relationQb.relation.mock.calls.map(call => call[1]);
    expect(relationNames).toEqual(
      expect.arrayContaining(['spaces', 'subSpaces', 'lockSlots', 'lock']),
    );
    expect(mockQueryBuilder.leftJoinAndSelect).not.toHaveBeenCalled();
  });
});
