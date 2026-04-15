import { NotFoundException } from '@nestjs/common';

import { DeleteAccessPolicyUseCase } from './delete-access-policy.use-case';

/**
 * Unit tests for DeleteAccessPolicyUseCase focusing on the two-phase cascade:
 *
 *  Phase 1 – external API invalidations via deleteAccessKeyUseCase.invokeExternalInvalidation()
 *  Phase 2 – atomic DB soft-delete via dataSource.transaction()
 *
 * No real DB or HTTP connections are made.
 */

// ---- helpers ----

function makeAccessCredential(id: number, keys: any[] = []) {
  return { id, isActive: true, type: 'MOBILE_ACCESS_KEY', keys };
}

function makeAccessKey(id: number) {
  return { id, isActive: true, isRecorded: true };
}

function makeAccessPolicy(id: number, accessCredentials: any[] = []) {
  return { id, isActive: true, accessCredentials };
}

// ---- stubs ----

const mockRequestContext = { currentUser: { id: 99 } } as any;
const mockLogger = {
  debug: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
} as any;

function makeGetAccessPolicyUseCase(accessPolicy: any) {
  return { execute: jest.fn().mockResolvedValue({ data: accessPolicy }) };
}

function makeGetAccessCredentialUseCase(
  accessCredentialMap: Record<number, any>,
) {
  return {
    execute: jest
      .fn()
      .mockImplementation(({ id }: { id: number }) =>
        Promise.resolve({ data: accessCredentialMap[id] }),
      ),
  };
}

function makeDeleteAccessKeyUseCase(shouldFail = false) {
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

describe('DeleteAccessPolicyUseCase', () => {
  it('throws NotFoundException when access-policy is inactive', async () => {
    const perm = { ...makeAccessPolicy(1), isActive: false };
    const useCase = new DeleteAccessPolicyUseCase(
      mockRequestContext,
      makeRepositoryService(makeMockDataSource()) as any,
      mockLogger,
      makeDeleteAccessKeyUseCase() as any,
      makeGetAccessPolicyUseCase(perm) as any,
      makeGetAccessCredentialUseCase({}) as any,
    );

    await expect(useCase.execute({ id: 1 })).rejects.toThrow(NotFoundException);
  });

  it('calls invokeExternalInvalidation for each access-key', async () => {
    const key1 = makeAccessKey(10);
    const key2 = makeAccessKey(11);
    const accessCredential = makeAccessCredential(5, [key1, key2]);
    const perm = makeAccessPolicy(1, [accessCredential]);

    const deleteAccessKeyUseCase = makeDeleteAccessKeyUseCase();
    const ds = makeMockDataSource();

    const useCase = new DeleteAccessPolicyUseCase(
      mockRequestContext,
      makeRepositoryService(ds) as any,
      mockLogger,
      deleteAccessKeyUseCase as any,
      makeGetAccessPolicyUseCase(perm) as any,
      makeGetAccessCredentialUseCase({ 5: accessCredential }) as any,
    );

    await useCase.execute({ id: 1 });

    expect(
      deleteAccessKeyUseCase.invokeExternalInvalidation,
    ).toHaveBeenCalledTimes(2);
    expect(
      deleteAccessKeyUseCase.invokeExternalInvalidation,
    ).toHaveBeenCalledWith(key1, 'MOBILE_ACCESS_KEY');
    expect(
      deleteAccessKeyUseCase.invokeExternalInvalidation,
    ).toHaveBeenCalledWith(key2, 'MOBILE_ACCESS_KEY');
  });

  it('soft-deletes access-keys, access-credentials and access-policy in a single transaction', async () => {
    const key = makeAccessKey(10);
    const accessCredential = makeAccessCredential(5, [key]);
    const perm = makeAccessPolicy(1, [accessCredential]);

    const ds = makeMockDataSource();

    const useCase = new DeleteAccessPolicyUseCase(
      mockRequestContext,
      makeRepositoryService(ds) as any,
      mockLogger,
      makeDeleteAccessKeyUseCase() as any,
      makeGetAccessPolicyUseCase(perm) as any,
      makeGetAccessCredentialUseCase({ 5: accessCredential }) as any,
    );

    await useCase.execute({ id: 1 });

    // The transaction callback must have been called exactly once
    expect(ds.transaction).toHaveBeenCalledTimes(1);

    // manager.update should be called 3 times: accessKeys, accessCredentials, accessPolicy
    expect(ds.manager.update).toHaveBeenCalledTimes(3);
  });

  it('logs a warning but continues when an external access-key invalidation fails', async () => {
    const key = makeAccessKey(10);
    const accessCredential = makeAccessCredential(5, [key]);
    const perm = makeAccessPolicy(1, [accessCredential]);
    const ds = makeMockDataSource();

    const useCase = new DeleteAccessPolicyUseCase(
      mockRequestContext,
      makeRepositoryService(ds) as any,
      mockLogger,
      makeDeleteAccessKeyUseCase(true) as any, // remote failure
      makeGetAccessPolicyUseCase(perm) as any,
      makeGetAccessCredentialUseCase({ 5: accessCredential }) as any,
    );

    await useCase.execute({ id: 1 });

    // warning logged, but transaction still executed
    expect(mockLogger.warn).toHaveBeenCalled();
    expect(ds.transaction).toHaveBeenCalledTimes(1);
  });

  it('skips transaction if access-policy has no active access-credentials', async () => {
    const perm = makeAccessPolicy(1, []); // no accessCredentials
    const ds = makeMockDataSource();

    const useCase = new DeleteAccessPolicyUseCase(
      mockRequestContext,
      makeRepositoryService(ds) as any,
      mockLogger,
      makeDeleteAccessKeyUseCase() as any,
      makeGetAccessPolicyUseCase(perm) as any,
      makeGetAccessCredentialUseCase({}) as any,
    );

    await useCase.execute({ id: 1 });

    // Transaction still runs (accessPolicy soft-delete always happens)
    expect(ds.transaction).toHaveBeenCalledTimes(1);
    // But update for accessKeys and accessCredentials is NOT called (empty arrays)
    // Only the accessPolicy update is called
    expect(ds.manager.update).toHaveBeenCalledTimes(1);
  });
});
