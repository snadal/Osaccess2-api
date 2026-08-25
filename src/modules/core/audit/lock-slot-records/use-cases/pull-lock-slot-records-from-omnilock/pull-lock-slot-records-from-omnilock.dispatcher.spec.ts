import { PullLockSlotRecordsFromOmnilockDispatcher } from './pull-lock-slot-records-from-omnilock.dispatcher';

describe('PullLockSlotRecordsFromOmnilockDispatcher', () => {
  const tenant = {
    id: 1,
    subdomain: 'demo',
    omnilockServiceUrl: 'https://omni',
  } as any;

  it('schedules process once and reports alreadyRunning on second enqueue', () => {
    const processPromise = new Promise<{ data: Record<string, number> }>(() => {
      // Intentionally never resolves — keeps the job "running" for this test
    });

    const moduleRef = {
      registerRequestByContextId: jest.fn(),
      resolve: jest.fn().mockResolvedValue({
        process: jest.fn().mockReturnValue(processPromise),
      }),
    };

    const dispatcher = new PullLockSlotRecordsFromOmnilockDispatcher(
      moduleRef as any,
    );

    expect(
      dispatcher.enqueue({ tenantId: 'demo', tenant, traceId: 't1' }),
    ).toBe(false);
    expect(
      dispatcher.enqueue({ tenantId: 'demo', tenant, traceId: 't2' }),
    ).toBe(true);
    expect(dispatcher.isRunning('demo')).toBe(true);
    expect(moduleRef.registerRequestByContextId).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: { 'x-tenant-id': 'demo' },
        tenant,
        traceId: 't1',
      }),
      expect.anything(),
    );
    expect(moduleRef.resolve).toHaveBeenCalledTimes(1);
  });
});
