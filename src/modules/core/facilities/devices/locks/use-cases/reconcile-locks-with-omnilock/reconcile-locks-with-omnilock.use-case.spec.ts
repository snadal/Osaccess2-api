import { RepositoryUtils } from 'src/shared/common/utils';

import { ReconcileLocksWithOmnilockUseCase } from './reconcile-locks-with-omnilock.use-case';

jest.mock('src/shared/common/utils', () => {
  const actual = jest.requireActual('src/shared/common/utils');
  return {
    ...actual,
    RepositoryUtils: {
      ...actual.RepositoryUtils,
      applyActiveFilter: jest.fn(),
      getEntitiesByQueryBuilder: jest.fn(),
    },
  };
});

jest.mock(
  'src/modules/integrations/omnilock/shared/omnilock-fetch-all-locks.util',
  () => ({
    fetchAllOmnilockLocks: jest.fn(),
  }),
);

import { fetchAllOmnilockLocks } from 'src/modules/integrations/omnilock/shared/omnilock-fetch-all-locks.util';

describe('ReconcileLocksWithOmnilockUseCase', () => {
  const mockLogger = {
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  } as any;

  const createQueryBuilder = jest.fn().mockReturnValue({
    andWhere: jest.fn().mockReturnThis(),
  });

  const lockRepository = { createQueryBuilder };

  const repositoryService = {
    getRepository: jest.fn().mockResolvedValue(lockRepository),
  };

  const omnilockGetCredentialsUseCase = {
    execute: jest.fn(),
  };

  const omnilockListLocksUseCase = {
    execute: jest.fn(),
  };

  const deleteLockUseCase = {
    execute: jest.fn().mockResolvedValue({
      data: { message: 'Lock deleted successfully' },
    }),
  };

  function makeUseCase() {
    return new ReconcileLocksWithOmnilockUseCase(
      mockLogger,
      repositoryService as any,
      omnilockGetCredentialsUseCase as any,
      omnilockListLocksUseCase as any,
      deleteLockUseCase as any,
    );
  }

  beforeEach(() => {
    jest.clearAllMocks();
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      [
        {
          id: 4,
          externalId: '8313819',
          lockSlotId: 4,
          macAddress: '81:A9:B0:89:D8:4B',
          alias: 'zombie-a',
        },
        {
          id: 13,
          externalId: '8318744',
          lockSlotId: 3,
          macAddress: '5F:63:8A:2E:63:21',
          alias: 'kept',
        },
      ],
      2,
    ]);
    omnilockGetCredentialsUseCase.execute.mockResolvedValue({
      data: {
        omnilockClientId: 'client',
        omnilockMasterAccessToken: 'token',
      },
    });
    (fetchAllOmnilockLocks as jest.Mock).mockResolvedValue([
      { lockId: 8318744, lockMac: '5F:63:8A:2E:63:21', lockAlias: 'kept' },
      {
        lockId: 8318745,
        lockMac: 'C1:ED:E7:27:D1:70',
        lockAlias: 'only-remote',
      },
    ]);
  });

  it('dryRun reports zombies without deleting', async () => {
    const useCase = makeUseCase();

    const result = await useCase.execute({ dryRun: true });

    expect(result.data.skipped).toBe(false);
    expect(result.data.dryRun).toBe(true);
    expect(result.data.removed).toEqual([
      expect.objectContaining({ id: 4, externalId: '8313819' }),
    ]);
    expect(result.data.kept).toEqual([
      expect.objectContaining({ id: 13, externalId: '8318744' }),
    ]);
    expect(result.data.omnilockOnly).toEqual([
      expect.objectContaining({ lockId: '8318745' }),
    ]);
    expect(deleteLockUseCase.execute).not.toHaveBeenCalled();
  });

  it('deletes zombie locks when not dryRun', async () => {
    const useCase = makeUseCase();

    const result = await useCase.execute({ dryRun: false });

    expect(result.data.removed.map(item => item.id)).toEqual([4]);
    expect(deleteLockUseCase.execute).toHaveBeenCalledWith({ id: 4 });
  });

  it('skips without throwing when Omnilock credentials fail', async () => {
    omnilockGetCredentialsUseCase.execute.mockRejectedValue(
      new Error('no credentials'),
    );
    const useCase = makeUseCase();

    const result = await useCase.execute({});

    expect(result.data.skipped).toBe(true);
    expect(result.data.reason).toContain('no credentials');
    expect(deleteLockUseCase.execute).not.toHaveBeenCalled();
  });

  it('skips without throwing when Omnilock list fails', async () => {
    (fetchAllOmnilockLocks as jest.Mock).mockRejectedValue(
      new Error('list failed'),
    );
    const useCase = makeUseCase();

    const result = await useCase.execute({});

    expect(result.data.skipped).toBe(true);
    expect(result.data.reason).toContain('list failed');
    expect(deleteLockUseCase.execute).not.toHaveBeenCalled();
  });
});
