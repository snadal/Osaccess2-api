import { ReconcileLockSlotLockRelationUseCase } from './reconcile-lock-slot-lock-relation.use-case';

describe('ReconcileLockSlotLockRelationUseCase', () => {
  const mockLogger = {
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  } as any;

  function makeUseCase(staleRows: Array<{ id: number | string }>) {
    const getRawMany = jest.fn().mockResolvedValue(staleRows);
    const andWhere = jest.fn().mockReturnThis();
    const where = jest.fn().mockReturnThis();
    const select = jest.fn().mockReturnThis();
    const leftJoin = jest.fn().mockReturnThis();
    const createQueryBuilder = jest.fn().mockReturnValue({
      leftJoin,
      select,
      where,
      andWhere,
      getRawMany,
    });
    const query = jest.fn().mockResolvedValue(undefined);

    const lockSlotRepo = { createQueryBuilder, query };
    const repositoryService = {
      getRepository: jest.fn().mockResolvedValue(lockSlotRepo),
    };

    const useCase = new ReconcileLockSlotLockRelationUseCase(
      repositoryService as any,
      mockLogger,
    );

    return { useCase, lockSlotRepo, getRawMany, query };
  }

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns empty input unchanged without querying', async () => {
    const { useCase, lockSlotRepo } = makeUseCase([]);

    const result = await useCase.execute({ lockSlots: [] });

    expect(result).toEqual([]);
    expect(lockSlotRepo.createQueryBuilder).not.toHaveBeenCalled();
  });

  it('keeps in-memory slots when no stale rows exist', async () => {
    const { useCase, query } = makeUseCase([]);
    const slot = { id: 1, lockId: 10, lock: { id: 10 } } as any;

    await useCase.execute({ lockSlots: [slot] });

    expect(slot.lockId).toBe(10);
    expect(query).not.toHaveBeenCalled();
  });

  it('clears lock_id via SQL and nulls matching in-memory slots', async () => {
    const { useCase, query } = makeUseCase([{ id: 2 }, { id: '3' }]);
    const slotKeep = { id: 1, lockId: 10, lock: { id: 10 } } as any;
    const slotClearA = { id: 2, lockId: 20, lock: { id: 20 } } as any;
    const slotClearB = { id: 3, lockId: 30, lock: { id: 30 } } as any;

    await useCase.execute({
      lockSlots: [slotKeep, slotClearA, slotClearB],
    });

    expect(query).toHaveBeenCalledWith(
      `UPDATE lock_slot SET lock_id = NULL WHERE id = ANY($1::int[])`,
      [[2, 3]],
    );
    expect(slotKeep.lockId).toBe(10);
    expect(slotClearA.lockId).toBeNull();
    expect(slotClearA.lock).toBeNull();
    expect(slotClearB.lockId).toBeNull();
    expect(slotClearB.lock).toBeNull();
    expect(mockLogger.warn).toHaveBeenCalledWith(
      'ReconcileLockSlotLockRelationUseCase',
      expect.stringContaining('2, 3'),
    );
  });

  it('does not UPDATE when stale query returns empty', async () => {
    const { useCase, query } = makeUseCase([]);
    const slot = { id: 1, lockId: 10 } as any;

    await useCase.execute({ lockSlots: [slot] });

    expect(query).not.toHaveBeenCalled();
  });
});
