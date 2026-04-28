jest.mock('src/config', () => ({
  TENANT_MIGRATIONS_ENABLED: 'true',
  TENANT_MIGRATIONS_TIMEOUT_MS: 5000,
  TENANT_MIGRATIONS_CACHE_TTL_MS: 60000,
}));

import { TenantMigrationService } from './tenant-migration.service';

function makeDataSource(hasPending = false) {
  return {
    showMigrations: jest.fn().mockResolvedValue(hasPending),
    runMigrations: jest.fn().mockResolvedValue([]),
  } as any;
}

describe('TenantMigrationService', () => {
  it('runs migrations when there are pending migrations', async () => {
    const service = new TenantMigrationService();
    const ds = makeDataSource(true);

    await service.ensureTenantSchemaUpToDate('tenant-a', ds);

    expect(ds.showMigrations).toHaveBeenCalledTimes(1);
    expect(ds.runMigrations).toHaveBeenCalledTimes(1);
  });

  it('does not run migrations when schema is up to date', async () => {
    const service = new TenantMigrationService();
    const ds = makeDataSource(false);

    await service.ensureTenantSchemaUpToDate('tenant-a', ds);

    expect(ds.showMigrations).toHaveBeenCalledTimes(1);
    expect(ds.runMigrations).not.toHaveBeenCalled();
  });

  it('deduplicates concurrent migration checks for the same tenant', async () => {
    const service = new TenantMigrationService();
    const ds = makeDataSource(true);

    await Promise.all([
      service.ensureTenantSchemaUpToDate('tenant-a', ds),
      service.ensureTenantSchemaUpToDate('tenant-a', ds),
    ]);

    expect(ds.showMigrations).toHaveBeenCalledTimes(1);
    expect(ds.runMigrations).toHaveBeenCalledTimes(1);
  });
});

