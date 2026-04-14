import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';

/**
 * Unit tests for RepositoryService focusing on:
 *  1. DataSource cache hit / miss
 *  2. Eviction when cache reaches max size (100)
 *  3. Tenant validation errors
 *  4. Health-check path short-circuit
 */

// We test the eviction logic and tenant validation without spinning up a real DB.
// The DataSource is stubbed so no actual Postgres connection is made.

function makeDataSource(isInit = true) {
  return {
    isInitialized: isInit,
    initialize: jest.fn().mockResolvedValue(undefined),
    destroy: jest.fn().mockResolvedValue(undefined),
    getRepository: jest.fn(),
  };
}

// ---- Minimal mocks for RepositoryService dependencies ----

const mockOsadmin = {
  execute: jest.fn(),
};

const FAKE_TENANT_DB = {
  databaseHost: 'localhost',
  databasePort: '5432',
  databaseUsername: 'user',
  databasePassword: 'pass',
  databaseName: 'testdb',
  databaseSsl: false,
};

// Patch DataSource constructor to avoid real connections
let mockDataSourceInstance: ReturnType<typeof makeDataSource>;
jest.mock('typeorm', () => {
  const actual = jest.requireActual('typeorm');
  return {
    ...actual,
    DataSource: jest.fn().mockImplementation(() => {
      mockDataSourceInstance = makeDataSource(false);
      // initialize() marks it as initialized
      mockDataSourceInstance.initialize.mockImplementation(async () => {
        mockDataSourceInstance.isInitialized = true;
      });
      return mockDataSourceInstance;
    }),
  };
});

// Patch config to avoid env-var reads
jest.mock('src/config', () => ({
  DB_SQL_LOGGING: 'false',
  DB_SYNCRONIZE: 'false',
}));

import { type RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { RepositoryService } from './repository.service';

function makeContext(tenantId: string, path = '/api/v1/users') {
  return {
    tenantId,
    path,
    currentUser: undefined,
    tenant: undefined,
    traceId: undefined,
  } as unknown as RequestContextService;
}

describe('RepositoryService', () => {
  // Clear the static DataSource cache between tests
  beforeEach(() => {
    (RepositoryService as any).dataSourceMap = new Map();
    mockOsadmin.execute.mockResolvedValue({ data: FAKE_TENANT_DB });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('throws BadRequestException when tenantId is missing', async () => {
    const svc = new RepositoryService(makeContext(''), mockOsadmin as any);
    await expect(svc.getDataSource()).rejects.toThrow(BadRequestException);
  });

  it('throws ServiceUnavailableException when isSkipTenantValidation is true', async () => {
    const ctx = {
      ...makeContext('demo'),
      isSkipTenantValidation: true,
    } as unknown as RequestContextService;
    const svc = new RepositoryService(ctx, mockOsadmin as any);
    await expect(svc.getDataSource()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('creates a new DataSource on first call and caches it', async () => {
    const svc = new RepositoryService(
      makeContext('tenant-a'),
      mockOsadmin as any,
    );
    const ds = await svc.getDataSource();
    expect(ds).toBeDefined();
    expect(ds.isInitialized).toBe(true);
    // Second call must reuse the cached entry (osadmin called only once)
    await svc.getDataSource();
    expect(mockOsadmin.execute).toHaveBeenCalledTimes(1);
  });

  it('throws ServiceUnavailableException when OSAdmin returns no tenant', async () => {
    mockOsadmin.execute.mockResolvedValue({ data: null });
    const svc = new RepositoryService(
      makeContext('unknown'),
      mockOsadmin as any,
    );
    await expect(svc.getDataSource()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('evicts the oldest DataSource when cache reaches 100 entries', async () => {
    const MAX = 100;
    const map: Map<string, any> = (RepositoryService as any).dataSourceMap;

    // Pre-fill cache to MAX with fake (already-initialized) data sources
    for (let i = 0; i < MAX; i++) {
      map.set(`tenant-${i}`, makeDataSource(true));
    }

    expect(map.size).toBe(MAX);
    const oldestAccessKey = map.keys().next().value; // 'tenant-0'

    // Adding one more should evict 'tenant-0'
    const svc = new RepositoryService(
      makeContext('tenant-new'),
      mockOsadmin as any,
    );
    await svc.getDataSource();

    expect(map.has(oldestAccessKey)).toBe(false);
    expect(map.has('tenant-new')).toBe(true);
    expect(map.size).toBe(MAX); // still MAX after evict + add
  });

  it('reinitializes a cached DataSource if it lost its connection', async () => {
    const staleDs = makeDataSource(false); // isInitialized = false
    (RepositoryService as any).dataSourceMap.set('tenant-x', staleDs);

    const svc = new RepositoryService(
      makeContext('tenant-x'),
      mockOsadmin as any,
    );
    await svc.getDataSource();

    expect(staleDs.initialize).toHaveBeenCalledTimes(1);
    // OSAdmin should NOT be called since the entry already existed
    expect(mockOsadmin.execute).not.toHaveBeenCalled();
  });
});
