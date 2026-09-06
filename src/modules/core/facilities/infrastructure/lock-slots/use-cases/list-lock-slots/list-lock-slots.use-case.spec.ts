import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';

import { ListLockSlotsUseCase } from './list-lock-slots.use-case';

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
  leftJoinAndSelect: jest.fn().mockReturnThis(),
};

const mockLogger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  log: jest.fn(),
} as any;

function makeUseCase() {
  const lockSlotRepository = {
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    metadata: { columns: [], relations: [] },
  };

  return new ListLockSlotsUseCase(
    { getRepository: jest.fn().mockResolvedValue(lockSlotRepository) } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn() } as any,
    { execute: jest.fn().mockResolvedValue([]) } as any,
    mockLogger,
  );
}

describe('ListLockSlotsUseCase', () => {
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

  it('joins lock instead of deferring it so UPSM can read Omnilock columns', async () => {
    const useCase = makeUseCase();

    await useCase.execute({
      includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
      includeNestedParents: true,
      limit: -1,
    } as any);

    expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'lockSlot.lock',
      'lock',
    );
    expect(RepositoryUtils.applyRelations).toHaveBeenCalledWith(
      expect.objectContaining({ relations: [] }),
    );
    expect(mockQueryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'lockSlot.subSpace',
      'subSpace',
    );
  });

  it('still defers non-lock relations', async () => {
    const useCase = makeUseCase();

    await useCase.execute({
      includeRelations: [
        LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK,
        LOCK_SLOT_ENTITY_INCLUDE_ENUM.SUB_SPACE,
      ],
    } as any);

    expect(RepositoryUtils.applyRelations).toHaveBeenCalledWith(
      expect.objectContaining({
        relations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.SUB_SPACE],
      }),
    );
  });
});
