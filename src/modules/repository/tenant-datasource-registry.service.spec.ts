/**
 * Unit tests for TenantDataSourceRegistry — cache hit/miss, LRU eviction,
 * concurrent initialization deduplication, and shutdown cleanup.
 */

function makeDataSource(isInit = true) {
  return {
    isInitialized: isInit,
    initialize: jest.fn().mockImplementation(async function (this: any) {
      this.isInitialized = true;
    }),
    destroy: jest.fn().mockImplementation(async function (this: any) {
      this.isInitialized = false;
    }),
  };
}

let lastCreated: ReturnType<typeof makeDataSource>;
jest.mock('typeorm', () => {
  const actual = jest.requireActual('typeorm');
  return {
    ...actual,
    DataSource: jest.fn().mockImplementation(() => {
      lastCreated = makeDataSource(false);
      return lastCreated;
    }),
  };
});

import { TenantDataSourceRegistry } from './tenant-datasource-registry.service';

const FAKE_OPTIONS = () =>
  ({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'u',
    password: 'p',
    database: 'd',
  }) as any;

function makeMetricsMock() {
  const counter = () => ({ inc: jest.fn() });
  const gauge = () => ({ set: jest.fn(), inc: jest.fn(), dec: jest.fn() });
  return {
    tenantDsAcquires: counter(),
    tenantDsEvictions: counter(),
    tenantDsInitErrors: counter(),
    tenantDsCacheSize: gauge(),
    tenantDsInflight: gauge(),
    tenantDsInitDurationSeconds: { startTimer: jest.fn(() => jest.fn()) },
  } as any;
}

describe('TenantDataSourceRegistry', () => {
  let registry: TenantDataSourceRegistry;

  beforeEach(() => {
    registry = new TenantDataSourceRegistry(makeMetricsMock());
  });

  afterEach(async () => {
    await registry.onModuleDestroy();
    jest.clearAllMocks();
  });

  it('creates a new DataSource on first acquire and caches it', async () => {
    const ds1 = await registry.acquire('tenant-a', FAKE_OPTIONS);
    const ds2 = await registry.acquire('tenant-a', FAKE_OPTIONS);
    expect(ds1).toBe(ds2);
    expect(registry.size).toBe(1);
  });

  it('deduplicates concurrent acquires for the same tenant', async () => {
    const factory = jest.fn(FAKE_OPTIONS);
    const [a, b] = await Promise.all([
      registry.acquire('tenant-a', factory),
      registry.acquire('tenant-a', factory),
    ]);
    expect(a).toBe(b);
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('evicts the oldest entry when cache is full', async () => {
    const MAX = 100;
    for (let i = 0; i < MAX; i++) {
      await registry.acquire(`tenant-${i}`, FAKE_OPTIONS);
    }
    expect(registry.size).toBe(MAX);

    await registry.acquire('tenant-new', FAKE_OPTIONS);
    expect(registry.size).toBe(MAX);
    expect((registry as any).cache.has('tenant-0')).toBe(false);
    expect((registry as any).cache.has('tenant-new')).toBe(true);
  });

  it('reinitializes a cached DataSource that lost its connection', async () => {
    const ds = await registry.acquire('tenant-x', FAKE_OPTIONS);
    (ds as any).isInitialized = false;

    await registry.acquire('tenant-x', FAKE_OPTIONS);
    expect((ds as any).initialize).toHaveBeenCalled();
  });

  it('destroys all cached DataSources on shutdown', async () => {
    const ds1 = await registry.acquire('tenant-a', FAKE_OPTIONS);
    const ds2 = await registry.acquire('tenant-b', FAKE_OPTIONS);

    await registry.onModuleDestroy();

    expect((ds1 as any).destroy).toHaveBeenCalled();
    expect((ds2 as any).destroy).toHaveBeenCalled();
    expect(registry.size).toBe(0);
  });
});
