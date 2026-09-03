import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';

/**
 * Unit tests for RepositoryService. The registry-backed cache is tested
 * separately in tenant-datasource-registry.service.spec.ts; here we only
 * verify the request-scoped service delegates correctly and enforces
 * tenant validation.
 */

function makeDataSource(isInit = true) {
  return {
    isInitialized: isInit,
    initialize: jest.fn().mockResolvedValue(undefined),
    destroy: jest.fn().mockResolvedValue(undefined),
    getRepository: jest.fn(),
  };
}

const mockOsadmin = {
  execute: jest.fn(),
};

const FAKE_TENANT_DB = {
  id: 10,
  databaseHost: 'localhost',
  databasePort: '5432',
  databaseUsername: 'user',
  databasePassword: 'pass',
  databaseName: 'testdb',
  databaseSsl: false,
};

jest.mock('src/config', () => ({
  DB_SQL_LOGGING: 'false',
  DB_SYNCRONIZE: 'false',
  DB_MIGRATIONS_TABLE_NAME: 'typeorm_migrations',
}));

import { type MigrationService } from 'src/database/use-cases/migration/migration.service';
import { type RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { RepositoryService } from './repository.service';
import { type TenantDataSourceRegistry } from './tenant-datasource-registry.service';

function makeContext(tenantId: string, path = '/api/v1/users') {
  return {
    tenantId,
    path,
    currentUser: undefined,
    tenant: undefined,
    traceId: undefined,
  } as unknown as RequestContextService;
}

function makeRegistry() {
  const acquire = jest.fn(
    async (_tenantId: string, factory: () => Promise<unknown> | unknown) => {
      await factory();
      return makeDataSource(true);
    },
  );
  return { acquire } as unknown as TenantDataSourceRegistry & {
    acquire: jest.Mock;
  };
}

describe('RepositoryService', () => {
  const migrationService = {
    ensureSchemaUpToDate: jest.fn().mockResolvedValue(undefined),
  } as unknown as MigrationService;

  beforeEach(() => {
    mockOsadmin.execute.mockResolvedValue({ data: FAKE_TENANT_DB });
    (migrationService.ensureSchemaUpToDate as jest.Mock).mockResolvedValue(
      undefined,
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('throws BadRequestException when tenantId is missing', async () => {
    const svc = new RepositoryService(
      makeContext(''),
      mockOsadmin as any,
      makeRegistry(),
      migrationService,
    );
    await expect(svc.getDataSource()).rejects.toThrow(BadRequestException);
  });

  it('throws ServiceUnavailableException when isSkipTenantValidation is true and no tenant', async () => {
    const ctx = {
      ...makeContext(''),
      isSkipTenantValidation: true,
    } as unknown as RequestContextService;
    const svcWithMigration = new RepositoryService(
      ctx,
      mockOsadmin as any,
      makeRegistry(),
      migrationService,
    );
    await expect(svcWithMigration.getDataSource()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('delegates to the registry and fetches credentials via OSAdmin', async () => {
    const registry = makeRegistry();
    const svc = new RepositoryService(
      makeContext('tenant-a'),
      mockOsadmin as any,
      registry,
      migrationService,
    );

    const ds = await svc.getDataSource();

    expect(ds).toBeDefined();
    expect(registry.acquire).toHaveBeenCalledTimes(1);
    expect(registry.acquire.mock.calls[0][0]).toBe('subdomain:tenant-a');
    expect(mockOsadmin.execute).toHaveBeenCalledWith({ subdomain: 'tenant-a' });
    expect(migrationService.ensureSchemaUpToDate).toHaveBeenCalledWith(
      'subdomain:tenant-a',
      ds,
    );
  });

  it('looks up OSAdmin by tenant id when x-tenant-id is digits-only', async () => {
    const registry = makeRegistry();
    const svc = new RepositoryService(
      makeContext('001'),
      mockOsadmin as any,
      registry,
      migrationService,
    );

    await svc.getDataSource();

    expect(registry.acquire.mock.calls[0][0]).toBe('id:1');
    expect(mockOsadmin.execute).toHaveBeenCalledWith({ id: 1 });
  });

  it('throws ServiceUnavailableException when OSAdmin returns no tenant', async () => {
    mockOsadmin.execute.mockResolvedValue({ data: null });
    const svc = new RepositoryService(
      makeContext('unknown'),
      mockOsadmin as any,
      makeRegistry(),
      migrationService,
    );
    await expect(svc.getDataSource()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('persists osadminTenantId when the local column is empty', async () => {
    const update = jest.fn().mockResolvedValue({ affected: 1 });
    const ds = {
      isInitialized: true,
      initialize: jest.fn(),
      destroy: jest.fn(),
      getRepository: jest.fn().mockReturnValue({
        createQueryBuilder: () => ({
          andWhere: jest.fn().mockReturnThis(),
          orderBy: jest.fn().mockReturnThis(),
          take: jest.fn().mockReturnThis(),
          getOne: jest.fn().mockResolvedValue({ id: 1, osadminTenantId: null }),
        }),
        update,
      }),
    };
    const registry = {
      acquire: jest.fn(
        async (_key: string, factory: () => Promise<unknown>) => {
          await factory();
          return ds;
        },
      ),
    } as unknown as TenantDataSourceRegistry;

    const svc = new RepositoryService(
      makeContext('demo'),
      mockOsadmin as any,
      registry,
      migrationService,
    );

    await svc.getDataSource();

    expect(update).toHaveBeenCalledWith({ id: 1 }, { osadminTenantId: 10 });
  });

  it('does not update osadminTenantId when it is already set', async () => {
    const update = jest.fn();
    const ds = {
      isInitialized: true,
      initialize: jest.fn(),
      destroy: jest.fn(),
      getRepository: jest.fn().mockReturnValue({
        createQueryBuilder: () => ({
          andWhere: jest.fn().mockReturnThis(),
          orderBy: jest.fn().mockReturnThis(),
          take: jest.fn().mockReturnThis(),
          getOne: jest.fn().mockResolvedValue({ id: 1, osadminTenantId: 10 }),
        }),
        update,
      }),
    };
    const registry = {
      acquire: jest.fn(
        async (_key: string, factory: () => Promise<unknown>) => {
          await factory();
          return ds;
        },
      ),
    } as unknown as TenantDataSourceRegistry;

    const svc = new RepositoryService(
      makeContext('demo'),
      mockOsadmin as any,
      registry,
      migrationService,
    );

    await svc.getDataSource();

    expect(update).not.toHaveBeenCalled();
  });
});
