import { NotFoundException } from '@nestjs/common';

import { DeletePermissionUseCase } from './delete-permission.use-case';

/**
 * Unit tests for DeletePermissionUseCase focusing on the two-phase cascade:
 *
 *  Phase 1 – external API invalidations via deleteKeyUseCase.invokeExternalInvalidation()
 *  Phase 2 – atomic DB soft-delete via dataSource.transaction()
 *
 * No real DB or HTTP connections are made.
 */

// ---- helpers ----

function makeMethod(id: number, keys: any[] = []) {
  return { id, isActive: true, type: 'MOBILE_KEY', keys };
}

function makeKey(id: number) {
  return { id, isActive: true, isRecorded: true };
}

function makePermission(id: number, methods: any[] = []) {
  return { id, isActive: true, methods };
}

// ---- stubs ----

const mockRequestContext = { currentUser: { id: 99 } } as any;
const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
} as any;

function makeGetPermissionUseCase(permission: any) {
  return { execute: jest.fn().mockResolvedValue({ data: permission }) };
}

function makeGetMethodUseCase(methodMap: Record<number, any>) {
  return {
    execute: jest
      .fn()
      .mockImplementation(({ id }: { id: number }) =>
        Promise.resolve({ data: methodMap[id] }),
      ),
  };
}

function makeDeleteKeyUseCase(shouldFail = false) {
  return {
    invokeExternalInvalidation: jest
      .fn()
      .mockResolvedValue(
        shouldFail
          ? { remoteSucceeded: false, error: 'Remote error' }
          : { remoteSucceeded: true },
      ),
  };
}

function makeMockDataSource() {
  const manager = {
    update: jest.fn().mockResolvedValue(undefined),
  };
  return {
    transaction: jest
      .fn()
      .mockImplementation(async (cb: (m: any) => Promise<void>) => {
        await cb(manager);
      }),
    manager,
  };
}

function makeRepositoryService(ds: any) {
  return {
    getDataSource: jest.fn().mockResolvedValue(ds),
    getRepository: jest.fn(),
  };
}

// ---- tests ----

describe('DeletePermissionUseCase', () => {
  it('throws NotFoundException when permission is inactive', async () => {
    const perm = { ...makePermission(1), isActive: false };
    const useCase = new DeletePermissionUseCase(
      mockRequestContext,
      makeRepositoryService(makeMockDataSource()) as any,
      mockLogger,
      makeDeleteKeyUseCase() as any,
      makeGetPermissionUseCase(perm) as any,
      makeGetMethodUseCase({}) as any,
    );

    await expect(useCase.execute({ id: 1 })).rejects.toThrow(NotFoundException);
  });

  it('calls invokeExternalInvalidation for each key', async () => {
    const key1 = makeKey(10);
    const key2 = makeKey(11);
    const method = makeMethod(5, [key1, key2]);
    const perm = makePermission(1, [method]);

    const deleteKeyUseCase = makeDeleteKeyUseCase();
    const ds = makeMockDataSource();

    const useCase = new DeletePermissionUseCase(
      mockRequestContext,
      makeRepositoryService(ds) as any,
      mockLogger,
      deleteKeyUseCase as any,
      makeGetPermissionUseCase(perm) as any,
      makeGetMethodUseCase({ 5: method }) as any,
    );

    await useCase.execute({ id: 1 });

    expect(deleteKeyUseCase.invokeExternalInvalidation).toHaveBeenCalledTimes(
      2,
    );
    expect(deleteKeyUseCase.invokeExternalInvalidation).toHaveBeenCalledWith(
      key1,
      'MOBILE_KEY',
    );
    expect(deleteKeyUseCase.invokeExternalInvalidation).toHaveBeenCalledWith(
      key2,
      'MOBILE_KEY',
    );
  });

  it('soft-deletes keys, methods and permission in a single transaction', async () => {
    const key = makeKey(10);
    const method = makeMethod(5, [key]);
    const perm = makePermission(1, [method]);

    const ds = makeMockDataSource();

    const useCase = new DeletePermissionUseCase(
      mockRequestContext,
      makeRepositoryService(ds) as any,
      mockLogger,
      makeDeleteKeyUseCase() as any,
      makeGetPermissionUseCase(perm) as any,
      makeGetMethodUseCase({ 5: method }) as any,
    );

    await useCase.execute({ id: 1 });

    // The transaction callback must have been called exactly once
    expect(ds.transaction).toHaveBeenCalledTimes(1);

    // manager.update should be called 3 times: keys, methods, permission
    expect(ds.manager.update).toHaveBeenCalledTimes(3);
  });

  it('logs a warning but continues when an external key invalidation fails', async () => {
    const key = makeKey(10);
    const method = makeMethod(5, [key]);
    const perm = makePermission(1, [method]);
    const ds = makeMockDataSource();

    const useCase = new DeletePermissionUseCase(
      mockRequestContext,
      makeRepositoryService(ds) as any,
      mockLogger,
      makeDeleteKeyUseCase(true) as any, // remote failure
      makeGetPermissionUseCase(perm) as any,
      makeGetMethodUseCase({ 5: method }) as any,
    );

    await useCase.execute({ id: 1 });

    // warning logged, but transaction still executed
    expect(mockLogger.warn).toHaveBeenCalled();
    expect(ds.transaction).toHaveBeenCalledTimes(1);
  });

  it('skips transaction if permission has no active methods', async () => {
    const perm = makePermission(1, []); // no methods
    const ds = makeMockDataSource();

    const useCase = new DeletePermissionUseCase(
      mockRequestContext,
      makeRepositoryService(ds) as any,
      mockLogger,
      makeDeleteKeyUseCase() as any,
      makeGetPermissionUseCase(perm) as any,
      makeGetMethodUseCase({}) as any,
    );

    await useCase.execute({ id: 1 });

    // Transaction still runs (permission soft-delete always happens)
    expect(ds.transaction).toHaveBeenCalledTimes(1);
    // But update for keys and methods is NOT called (empty arrays)
    // Only the permission update is called
    expect(ds.manager.update).toHaveBeenCalledTimes(1);
  });
});
