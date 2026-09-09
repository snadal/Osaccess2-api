jest.mock('src/config', () => ({
  DB_MIGRATIONS_ENABLED: 'true',
  DB_MIGRATIONS_TIMEOUT_MS: 5000,
  DB_MIGRATIONS_CACHE_TTL_MS: 60000,
  DB_SQL_LOGGING: 'false',
  DB_SYNCRONIZE: 'false',
  DB_MIGRATIONS_TABLE_NAME: 'typeorm_migrations',
}));

import { MigrationService } from 'src/database/use-cases/migration/migration.service';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { type TenantDataSourceRegistry } from 'src/modules/repository/tenant-datasource-registry.service';
import { type RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { type DataSource } from 'typeorm';

function makeDataSource(hasPending = false): DataSource {
  return {
    isInitialized: true,
    showMigrations: jest.fn().mockResolvedValue(hasPending),
    runMigrations: jest.fn().mockResolvedValue([]),
    getRepository: jest.fn(),
  } as unknown as DataSource;
}

const mockOsadmin = { execute: jest.fn() };

function makeContext(tenantId: string): RequestContextService {
  return {
    tenantId,
    path: '/api/v1/users',
    currentUser: undefined,
    tenant: undefined,
    traceId: undefined,
    isSkipTenantValidation: false,
  } as unknown as RequestContextService;
}

function makeRegistry(
  dataSource: DataSource,
): TenantDataSourceRegistry & { acquire: jest.Mock } {
  return {
    acquire: jest.fn(
      async (_tenantId: string, factory: () => Promise<unknown> | unknown) => {
        await factory();
        return dataSource;
      },
    ),
  } as unknown as TenantDataSourceRegistry & { acquire: jest.Mock };
}

describe('Migrations (e2e)', () => {
  const migrationService = {
    ensureSchemaUpToDate: jest.fn().mockResolvedValue(undefined),
  } as unknown as MigrationService;

  beforeEach(() => {
    mockOsadmin.execute.mockResolvedValue({
      data: {
        databaseHost: 'localhost',
        databasePort: '5432',
        databaseUsername: 'user',
        databasePassword: 'pass',
        databaseName: 'tenant_db',
        databaseSsl: false,
      },
    });
    (migrationService.ensureSchemaUpToDate as jest.Mock).mockClear();
  });

  it('invokes MigrationService when RepositoryService acquires a tenant data source', async () => {
    const dataSource = makeDataSource(true);
    const registry = makeRegistry(dataSource);
    const service = new RepositoryService(
      makeContext('tenant-a'),
      mockOsadmin as never,
      registry,
      migrationService,
    );

    await service.getDataSource();

    expect(registry.acquire).toHaveBeenCalledWith(
      'tenant-a',
      expect.any(Function),
    );
    expect(migrationService.ensureSchemaUpToDate).toHaveBeenCalledWith(
      'tenant-a',
      dataSource,
    );
  });

  it('runs pending migrations through MigrationService for tenant scope', async () => {
    const dataSource = makeDataSource(true);
    const realMigrationService = new MigrationService();

    await realMigrationService.ensureSchemaUpToDate('tenant-a', dataSource);

    expect(dataSource.showMigrations).toHaveBeenCalledTimes(1);
    expect(dataSource.runMigrations).toHaveBeenCalledTimes(1);
  });

  it('does not run migrations when tenant schema is up to date', async () => {
    const dataSource = makeDataSource(false);
    const realMigrationService = new MigrationService();

    await realMigrationService.ensureSchemaUpToDate('tenant-a', dataSource);

    expect(dataSource.showMigrations).toHaveBeenCalledTimes(1);
    expect(dataSource.runMigrations).not.toHaveBeenCalled();
  });
});
