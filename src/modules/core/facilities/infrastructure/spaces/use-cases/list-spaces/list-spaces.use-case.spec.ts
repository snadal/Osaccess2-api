import { NotFoundException } from '@nestjs/common';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { Floor } from 'src/modules/core/facilities/infrastructure/floors/entities/floor.entity';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';

import { Space, SPACE_ENTITY_INCLUDE_ENUM } from '../../entities/space.entity';
import { ListSpacesUseCase } from './list-spaces.use-case';

/**
 * Unit tests for ListSpacesUseCase.
 *
 * Focus areas:
 *  1. Happy path: returns paginated list
 *  2. IDs filter: throws NotFoundException when requested IDs not all found
 *  3. Floor/building context: always batch-loaded from floorId (UI needs building name)
 *  4. Nested children: batch-loaded when includeNestedChildren + SUB_SPACES are set
 */

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    applyFieldSelection: jest.fn(),
    applyManyToOneIdFilter: jest.fn(),
    applyRelations: jest.fn(),
    applySorting: jest.fn(),
    applyPagination: jest.fn(),
    ensureDeferredRelationJoinColumns: jest.fn(),
    getEntitiesByQueryBuilder: jest.fn(),
  },
  buildListResponse: jest
    .fn()
    .mockImplementation(({ data, total, page, limit }) => ({
      data,
      meta: { total, page, limit },
    })),
}));

// eslint-disable-next-line simple-import-sort/imports
import { RepositoryUtils, buildListResponse } from 'src/shared/common/utils';

const mockQueryBuilder = {
  andWhere: jest.fn().mockReturnThis(),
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

function makeSpaceRepository() {
  return {
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    metadata: { columns: [], relations: [] },
    target: Space,
  };
}

function makeFloorRepository(
  floors: Array<{ id: number; buildingId?: number; name?: string }>,
) {
  return {
    findBy: jest.fn().mockResolvedValue(floors),
    createQueryBuilder: jest.fn().mockReturnValue(makeRelationQueryBuilder()),
    metadata: { columns: [], relations: [] },
    target: Floor,
  };
}

function makeBuildingRepository(
  buildings: Array<{ id: number; name?: string }>,
) {
  return {
    findBy: jest.fn().mockResolvedValue(buildings),
    createQueryBuilder: jest.fn().mockReturnValue(makeRelationQueryBuilder()),
    metadata: { columns: [], relations: [] },
    target: Building,
  };
}

function makeSubSpaceRepository() {
  return {
    createQueryBuilder: jest.fn().mockReturnValue(makeRelationQueryBuilder()),
    metadata: { columns: [], relations: [] },
    target: SubSpace,
  };
}

function makeLockSlotRepository() {
  return {
    createQueryBuilder: jest.fn().mockReturnValue(makeRelationQueryBuilder()),
    metadata: { columns: [], relations: [] },
    target: LockSlot,
  };
}

function makeRepositoryService(repositories: {
  space?: ReturnType<typeof makeSpaceRepository>;
  floor?: ReturnType<typeof makeFloorRepository>;
  building?: ReturnType<typeof makeBuildingRepository>;
  subSpace?: ReturnType<typeof makeSubSpaceRepository>;
  lockSlot?: ReturnType<typeof makeLockSlotRepository>;
}) {
  const spaceRepo = repositories.space ?? makeSpaceRepository();
  const floorRepo = repositories.floor ?? makeFloorRepository([]);
  const buildingRepo = repositories.building ?? makeBuildingRepository([]);
  const subSpaceRepo = repositories.subSpace ?? makeSubSpaceRepository();
  const lockSlotRepo = repositories.lockSlot ?? makeLockSlotRepository();

  const repositoryByEntity = new Map<unknown, unknown>([
    [Space, spaceRepo],
    [Floor, floorRepo],
    [Building, buildingRepo],
    [SubSpace, subSpaceRepo],
    [LockSlot, lockSlotRepo],
  ]);

  return {
    getRepository: jest
      .fn()
      .mockImplementation(entity =>
        Promise.resolve(repositoryByEntity.get(entity) ?? spaceRepo),
      ),
  };
}

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

function makeUseCase(
  repositories?: Parameters<typeof makeRepositoryService>[0],
) {
  return new ListSpacesUseCase(
    mockLogger,
    makeRepositoryService(repositories ?? {}) as any,
  );
}

describe('ListSpacesUseCase', () => {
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

  it('returns empty list when no spaces exist', async () => {
    const useCase = makeUseCase();
    const result = await useCase.execute({} as any);

    expect(result.data).toEqual([]);
    expect(buildListResponse).toHaveBeenCalledWith(
      expect.objectContaining({ data: [], total: 0 }),
    );
  });

  it('applies types filter when provided', async () => {
    const useCase = makeUseCase();
    await useCase.execute({ types: ['ROOM'] } as any);

    expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
      'space.type IN (:...types)',
      { types: ['ROOM'] },
    );
  });

  it('throws NotFoundException when some requested IDs are missing', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [{ id: 1, floorId: 10 }],
      1,
    ]);

    const floorRepo = makeFloorRepository([{ id: 10, buildingId: 5 }]);
    const buildingRepo = makeBuildingRepository([{ id: 5, name: 'Tower' }]);
    const useCase = makeUseCase({
      floor: floorRepo,
      building: buildingRepo,
    });

    await expect(useCase.execute({ ids: [1, 2] } as any)).rejects.toThrow(
      NotFoundException,
    );
    await expect(useCase.execute({ ids: [1, 2] } as any)).rejects.toThrow(
      /Missing IDs: 2/,
    );
  });

  it('attaches floor and building to each space using floorId', async () => {
    const spaces = [
      { id: 1, floorId: 10 },
      { id: 2, floorId: 10 },
    ];
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      spaces,
      2,
    ]);

    const floorRepo = makeFloorRepository([
      { id: 10, buildingId: 5, name: 'Ground floor' },
    ]);
    const buildingRepo = makeBuildingRepository([
      { id: 5, name: 'Main building' },
    ]);
    const useCase = makeUseCase({
      floor: floorRepo,
      building: buildingRepo,
    });

    const result = await useCase.execute({} as any);

    expect(floorRepo.findBy).toHaveBeenCalled();
    expect(buildingRepo.findBy).toHaveBeenCalled();
    expect(result.data[0].floor).toEqual(
      expect.objectContaining({
        id: 10,
        name: 'Ground floor',
        building: expect.objectContaining({ id: 5, name: 'Main building' }),
      }),
    );
    expect(result.data[1].floor?.building?.name).toBe('Main building');
  });

  it('does not query floors when spaces have no floorId', async () => {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [{ id: 1 }],
      1,
    ]);

    const floorRepo = makeFloorRepository([]);
    const useCase = makeUseCase({ floor: floorRepo });

    const result = await useCase.execute({} as any);

    expect(floorRepo.findBy).not.toHaveBeenCalled();
    expect(result.data[0].floor).toBeUndefined();
  });

  it('registers includeRelations via applyRelations without list-query joins', async () => {
    const useCase = makeUseCase();
    await useCase.execute({
      includeRelations: [SPACE_ENTITY_INCLUDE_ENUM.FLOOR],
    } as any);

    expect(RepositoryUtils.applyRelations).toHaveBeenCalledWith(
      expect.objectContaining({
        relations: [SPACE_ENTITY_INCLUDE_ENUM.FLOOR],
      }),
    );
    expect(
      RepositoryUtils.ensureDeferredRelationJoinColumns,
    ).toHaveBeenCalled();
  });

  it('loads nested sub-space children when includeNestedChildren is true', async () => {
    const subSpaceRepo = makeSubSpaceRepository();
    const lockSlotRepo = makeLockSlotRepository();
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 1,
          floorId: 10,
          subSpaces: [{ id: 100, lockSlots: [{ id: 1000 }] }],
        },
      ],
      1,
    ]);

    const useCase = makeUseCase({
      floor: makeFloorRepository([{ id: 10, buildingId: 5 }]),
      building: makeBuildingRepository([{ id: 5, name: 'Tower' }]),
      subSpace: subSpaceRepo,
      lockSlot: lockSlotRepo,
    });

    await useCase.execute({
      includeRelations: [SPACE_ENTITY_INCLUDE_ENUM.SUB_SPACES],
      includeNestedChildren: true,
    } as any);

    expect(subSpaceRepo.createQueryBuilder).toHaveBeenCalled();
    expect(lockSlotRepo.createQueryBuilder).toHaveBeenCalled();
  });
});
