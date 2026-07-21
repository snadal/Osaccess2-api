import { ReconcileLockSlotLockRelationUseCase } from './reconcile-lock-slot-lock-relation.use-case';

describe('ReconcileLockSlotLockRelationUseCase', () => {
  const mockLogger = {
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  } as any;

  function makeRelationChain() {
    const set = jest.fn().mockResolvedValue(undefined);
    const of = jest.fn().mockReturnValue({ set });
    const relation = jest.fn().mockReturnValue({ of });
    return { set, of, relation };
  }

  function makeUseCase(locks: any[], relationChain = makeRelationChain()) {
    const lockRepo = {
      find: jest.fn().mockResolvedValue(locks),
    };
    const lockSlotRepo = {
      createQueryBuilder: jest.fn().mockReturnValue({
        relation: relationChain.relation,
      }),
    };
    const repositoryService = {
      getRepository: jest
        .fn()
        .mockImplementation(async (entity: { name: string }) => {
          if (entity.name === 'Lock') {
            return lockRepo;
          }
          return lockSlotRepo;
        }),
    };
    const useCase = new ReconcileLockSlotLockRelationUseCase(
      repositoryService as any,
      mockLogger,
    );
    return { useCase, lockRepo, relationChain };
  }

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns empty input unchanged', async () => {
    const { useCase, lockRepo } = makeUseCase([]);

    const result = await useCase.execute({ lockSlots: [] });

    expect(result).toEqual([]);
    expect(lockRepo.find).not.toHaveBeenCalled();
  });

  it('skips slots without lockId', async () => {
    const { useCase, lockRepo, relationChain } = makeUseCase([]);
    const slot = { id: 1, lockId: null, lock: null } as any;

    const result = await useCase.execute({ lockSlots: [slot] });

    expect(result[0].lockId).toBeNull();
    expect(lockRepo.find).not.toHaveBeenCalled();
    expect(relationChain.set).not.toHaveBeenCalled();
  });

  it('keeps relation when lock is active and has externalId', async () => {
    const { useCase, relationChain } = makeUseCase([
      { id: 10, isActive: true, externalId: '8301' },
    ]);
    const slot = { id: 1, lockId: 10, lock: { id: 10 } } as any;

    await useCase.execute({ lockSlots: [slot] });

    expect(slot.lockId).toBe(10);
    expect(relationChain.set).not.toHaveBeenCalled();
  });

  it('unlinks when lock is missing', async () => {
    const { useCase, relationChain } = makeUseCase([]);
    const slot = { id: 1, lockId: 99, lock: null } as any;

    await useCase.execute({ lockSlots: [slot] });

    expect(relationChain.of).toHaveBeenCalledWith(1);
    expect(relationChain.set).toHaveBeenCalledWith(null);
    expect(slot.lockId).toBeNull();
    expect(slot.lock).toBeNull();
    expect(mockLogger.warn).toHaveBeenCalledWith(
      'ReconcileLockSlotLockRelationUseCase',
      expect.stringContaining('lock missing'),
    );
  });

  it('unlinks when lock is soft-deleted', async () => {
    const { useCase, relationChain } = makeUseCase([
      { id: 10, isActive: false, externalId: '8301' },
    ]);
    const slot = { id: 2, lockId: 10, lock: null } as any;

    await useCase.execute({ lockSlots: [slot] });

    expect(relationChain.set).toHaveBeenCalledWith(null);
    expect(slot.lockId).toBeNull();
    expect(mockLogger.warn).toHaveBeenCalledWith(
      'ReconcileLockSlotLockRelationUseCase',
      expect.stringContaining('lock soft-deleted'),
    );
  });

  it('unlinks when lock has no externalId', async () => {
    const { useCase, relationChain } = makeUseCase([
      { id: 10, isActive: true, externalId: null },
    ]);
    const slot = { id: 3, lockId: 10, lock: null } as any;

    await useCase.execute({ lockSlots: [slot] });

    expect(relationChain.set).toHaveBeenCalledWith(null);
    expect(slot.lockId).toBeNull();
    expect(mockLogger.warn).toHaveBeenCalledWith(
      'ReconcileLockSlotLockRelationUseCase',
      expect.stringContaining('lock has no externalId'),
    );
  });

  it('resolves lockId from nested lock when RelationId is absent', async () => {
    const { useCase, relationChain } = makeUseCase([]);
    const slot = { id: 4, lockId: undefined, lock: { id: 55 } } as any;

    await useCase.execute({ lockSlots: [slot] });

    expect(relationChain.of).toHaveBeenCalledWith(4);
    expect(relationChain.set).toHaveBeenCalledWith(null);
    expect(slot.lockId).toBeNull();
  });
});
