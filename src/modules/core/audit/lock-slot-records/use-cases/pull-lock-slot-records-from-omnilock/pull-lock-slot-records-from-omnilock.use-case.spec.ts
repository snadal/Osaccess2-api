import { PullLockSlotRecordsFromOmnilockUseCase } from './pull-lock-slot-records-from-omnilock.use-case';

jest.mock('src/shared/common/utils', () => ({
  RepositoryUtils: {
    applyActiveFilter: jest.fn(),
    getEntitiesByQueryBuilder: jest.fn(),
  },
}));

import { RepositoryUtils } from 'src/shared/common/utils';

describe('PullLockSlotRecordsFromOmnilockUseCase', () => {
  const mockLogger = {
    warn: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
  } as any;

  const lockRepo = {
    createQueryBuilder: jest.fn().mockReturnValue({
      andWhere: jest.fn().mockReturnThis(),
    }),
  };

  const mockRequestContext = {
    tenantId: 'demo',
    tenant: { id: 1, subdomain: 'demo', omnilockServiceUrl: 'https://omni' },
    traceId: 'trace-1',
  };

  const mockDispatcher = {
    enqueue: jest.fn().mockReturnValue(false),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockDispatcher.enqueue.mockReturnValue(false);
  });

  function createUseCase(params: {
    locks: Array<{ id: number; externalId: string; isActive?: boolean }>;
    recordFindOne?: jest.Mock;
    historyExecute: jest.Mock;
    createExecute?: jest.Mock;
    dispatcher?: { enqueue: jest.Mock };
    requestContext?: Partial<typeof mockRequestContext>;
  }) {
    (RepositoryUtils.getEntitiesByQueryBuilder as jest.Mock).mockResolvedValue([
      params.locks,
      params.locks.length,
    ]);

    const recordRepo = {
      findOne: params.recordFindOne ?? jest.fn().mockResolvedValue(null),
    };

    return new PullLockSlotRecordsFromOmnilockUseCase(
      mockLogger,
      {
        getRepository: jest
          .fn()
          .mockImplementation(async (entity: { name: string }) =>
            entity.name === 'Lock' ? lockRepo : recordRepo,
          ),
      } as any,
      {
        ...mockRequestContext,
        ...params.requestContext,
      } as any,
      { execute: params.historyExecute } as any,
      {
        execute:
          params.createExecute ??
          jest.fn().mockResolvedValue({ data: { id: 99 } }),
      } as any,
      (params.dispatcher ?? mockDispatcher) as any,
    );
  }

  describe('execute (enqueue)', () => {
    it('accepts the request and schedules background processing', async () => {
      const useCase = createUseCase({
        locks: [],
        historyExecute: jest.fn(),
      });

      const result = await useCase.execute();

      expect(mockDispatcher.enqueue).toHaveBeenCalledWith({
        tenantId: 'demo',
        tenant: mockRequestContext.tenant,
        traceId: 'trace-1',
      });
      expect(result.data).toEqual({
        accepted: true,
        alreadyRunning: false,
      });
    });

    it('reports alreadyRunning when dispatcher finds an active job', async () => {
      mockDispatcher.enqueue.mockReturnValue(true);
      const useCase = createUseCase({
        locks: [],
        historyExecute: jest.fn(),
      });

      const result = await useCase.execute();

      expect(result.data.alreadyRunning).toBe(true);
      expect(result.data.accepted).toBe(true);
    });

    it('rejects when tenant context is missing', async () => {
      const useCase = createUseCase({
        locks: [],
        historyExecute: jest.fn(),
        requestContext: { tenantId: undefined, tenant: undefined },
      });

      await expect(useCase.execute()).rejects.toThrow(
        'Tenant context is required',
      );
    });
  });

  describe('process', () => {
    it('fetches history per lock and creates missing lock-slot-records', async () => {
      const historyExecute = jest.fn().mockResolvedValue({
        data: {
          pages: 1,
          list: [
            {
              lockId: 8301,
              recordType: 7,
              success: 1,
              serverDate: 1000,
              lockDate: 2000,
              keyboardPwd: '1234',
            },
          ],
        },
      });
      const createExecute = jest.fn().mockResolvedValue({ data: { id: 99 } });

      const useCase = createUseCase({
        locks: [{ id: 1, externalId: '8301', isActive: true }],
        historyExecute,
        createExecute,
      });

      const result = await useCase.process();

      expect(historyExecute).toHaveBeenCalledWith({
        ID: 8301,
        pageNo: 1,
        pageSize: 100,
      });
      expect(createExecute).toHaveBeenCalledWith({
        lockId: 8301,
        serverDate: new Date(1000),
        lockDate: new Date(2000),
        recordType: 7,
        success: 1,
        keyboardPwd: '1234',
        username: undefined,
      });
      expect(result.data).toEqual({
        locksTotal: 1,
        locksSynced: 1,
        locksSkipped: 0,
        locksFailed: 0,
        recordsCreated: 1,
        recordsSkipped: 0,
        recordsFailed: 0,
      });
    });

    it('uses accessKeyboardPwd when keyboardPwd is missing', async () => {
      const createExecute = jest.fn().mockResolvedValue({ data: { id: 1 } });
      const useCase = createUseCase({
        locks: [{ id: 1, externalId: '8301' }],
        historyExecute: jest.fn().mockResolvedValue({
          data: {
            pages: 1,
            list: [
              {
                lockId: 8301,
                recordType: 4,
                success: 1,
                serverDate: 1000,
                lockDate: 2000,
                accessKeyboardPwd: '9876',
              },
            ],
          },
        }),
        createExecute,
      });

      await useCase.process();

      expect(createExecute).toHaveBeenCalledWith(
        expect.objectContaining({ keyboardPwd: '9876' }),
      );
    });

    it('calls create for existing externalId (backfill) and counts as skipped', async () => {
      const createExecute = jest
        .fn()
        .mockResolvedValue({ data: { id: 5, externalId: '8301:2000:7' } });
      const useCase = createUseCase({
        locks: [{ id: 1, externalId: '8301', isActive: true }],
        recordFindOne: jest
          .fn()
          .mockResolvedValue({ id: 5, externalId: '8301:2000:7' }),
        historyExecute: jest.fn().mockResolvedValue({
          data: {
            pages: 1,
            list: [
              {
                lockId: 8301,
                recordType: 7,
                success: 1,
                serverDate: 1000,
                lockDate: 2000,
              },
            ],
          },
        }),
        createExecute,
      });

      const result = await useCase.process();

      expect(createExecute).toHaveBeenCalledTimes(1);
      expect(result.data.recordsSkipped).toBe(1);
      expect(result.data.recordsCreated).toBe(0);
    });

    it('counts malformed history items as recordsFailed', async () => {
      const createExecute = jest.fn();
      const useCase = createUseCase({
        locks: [{ id: 1, externalId: '8301', isActive: true }],
        historyExecute: jest.fn().mockResolvedValue({
          data: {
            pages: 1,
            list: [
              {
                lockId: 8301,
                recordType: 'bad',
                success: 1,
                serverDate: 1000,
                lockDate: 2000,
              },
            ],
          },
        }),
        createExecute,
      });

      const result = await useCase.process();

      expect(createExecute).not.toHaveBeenCalled();
      expect(result.data.recordsFailed).toBe(1);
      expect(result.data.recordsCreated).toBe(0);
    });

    it('counts create failures as recordsFailed', async () => {
      const createExecute = jest
        .fn()
        .mockRejectedValue(new Error('create failed'));
      const useCase = createUseCase({
        locks: [{ id: 1, externalId: '8301', isActive: true }],
        historyExecute: jest.fn().mockResolvedValue({
          data: {
            pages: 1,
            list: [
              {
                lockId: 8301,
                recordType: 7,
                success: 1,
                serverDate: 1000,
                lockDate: 2000,
              },
            ],
          },
        }),
        createExecute,
      });

      const result = await useCase.process();

      expect(result.data.recordsFailed).toBe(1);
      expect(mockLogger.warn).toHaveBeenCalled();
    });

    it('skips locks with invalid externalId and continues', async () => {
      const historyExecute = jest.fn();
      const useCase = createUseCase({
        locks: [
          { id: 1, externalId: 'not-a-number' },
          { id: 2, externalId: '8301' },
        ],
        historyExecute: historyExecute.mockResolvedValue({
          data: { pages: 1, list: [] },
        }),
      });

      const result = await useCase.process();

      expect(result.data.locksSkipped).toBe(1);
      expect(result.data.locksSynced).toBe(1);
      expect(historyExecute).toHaveBeenCalledTimes(1);
      expect(historyExecute).toHaveBeenCalledWith(
        expect.objectContaining({ ID: 8301 }),
      );
    });

    it('counts lock as failed when history fetch throws', async () => {
      const useCase = createUseCase({
        locks: [{ id: 1, externalId: '8301' }],
        historyExecute: jest.fn().mockRejectedValue(new Error('Omnilock down')),
      });

      const result = await useCase.process();

      expect(result.data.locksFailed).toBe(1);
      expect(result.data.locksSynced).toBe(0);
      expect(mockLogger.warn).toHaveBeenCalled();
    });

    it('paginates history until pages are exhausted', async () => {
      const historyExecute = jest
        .fn()
        .mockResolvedValueOnce({
          data: {
            pages: 2,
            list: [
              {
                lockId: 8301,
                recordType: 7,
                success: 1,
                serverDate: 1,
                lockDate: 10,
              },
            ],
          },
        })
        .mockResolvedValueOnce({
          data: {
            pages: 2,
            list: [
              {
                lockId: 8301,
                recordType: 4,
                success: 1,
                serverDate: 2,
                lockDate: 20,
              },
            ],
          },
        });

      const createExecute = jest.fn().mockResolvedValue({ data: { id: 1 } });
      const useCase = createUseCase({
        locks: [{ id: 1, externalId: '8301' }],
        historyExecute,
        createExecute,
      });

      const result = await useCase.process();

      expect(historyExecute).toHaveBeenCalledTimes(2);
      expect(result.data.recordsCreated).toBe(2);
    });
  });
});
