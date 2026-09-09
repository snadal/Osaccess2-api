jest.mock('src/config', () => ({
  DB_MIGRATIONS_ENABLED: 'true',
  DB_MIGRATIONS_TIMEOUT_MS: 5000,
  DB_MIGRATIONS_CACHE_TTL_MS: 60000,
}));

import { type DataSource } from 'typeorm';

import { MigrationService } from './migration.service';

function makeDataSource(hasPending = false): DataSource {
  return {
    showMigrations: jest.fn().mockResolvedValue(hasPending),
    runMigrations: jest.fn().mockResolvedValue([]),
  } as unknown as DataSource;
}

describe('MigrationService', () => {
  it('runs migrations when there are pending migrations', async () => {
    const service = new MigrationService();
    const ds = makeDataSource(true);

    await service.ensureSchemaUpToDate('tenant-a', ds);

    expect(ds.showMigrations).toHaveBeenCalledTimes(1);
    expect(ds.runMigrations).toHaveBeenCalledTimes(1);
  });

  it('does not run migrations when schema is up to date', async () => {
    const service = new MigrationService();
    const ds = makeDataSource(false);

    await service.ensureSchemaUpToDate('tenant-a', ds);

    expect(ds.showMigrations).toHaveBeenCalledTimes(1);
    expect(ds.runMigrations).not.toHaveBeenCalled();
  });

  it('deduplicates concurrent migration checks for the same scope', async () => {
    const service = new MigrationService();
    const ds = makeDataSource(true);

    await Promise.all([
      service.ensureSchemaUpToDate('tenant-a', ds),
      service.ensureSchemaUpToDate('tenant-a', ds),
    ]);

    expect(ds.showMigrations).toHaveBeenCalledTimes(1);
    expect(ds.runMigrations).toHaveBeenCalledTimes(1);
  });

  it('skips repeated checks within cache TTL for the same scope', async () => {
    const service = new MigrationService();
    const ds = makeDataSource(false);

    await service.ensureSchemaUpToDate('tenant-a', ds);
    await service.ensureSchemaUpToDate('tenant-a', ds);

    expect(ds.showMigrations).toHaveBeenCalledTimes(1);
  });

  it('tracks migration state independently per tenant scope', async () => {
    const service = new MigrationService();
    const dsA = makeDataSource(true);
    const dsB = makeDataSource(true);

    await service.ensureSchemaUpToDate('tenant-a', dsA);
    await service.ensureSchemaUpToDate('tenant-b', dsB);

    expect(dsA.runMigrations).toHaveBeenCalledTimes(1);
    expect(dsB.runMigrations).toHaveBeenCalledTimes(1);
  });

  it('rejects when migration exceeds timeout', async () => {
    jest.useFakeTimers();

    const service = new MigrationService();
    const ds = {
      showMigrations: jest.fn().mockResolvedValue(true),
      runMigrations: jest.fn(() => new Promise(() => {})),
    } as unknown as DataSource;

    const promise = service.ensureSchemaUpToDate('tenant-timeout', ds);
    jest.advanceTimersByTime(5001);

    await expect(promise).rejects.toThrow(/Migration timeout/);

    jest.useRealTimers();
  });
});
