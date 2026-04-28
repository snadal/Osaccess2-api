import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { MetricsService } from 'src/modules/metrics/metrics.service';
import { DataSource, DataSourceOptions } from 'typeorm';

interface CacheEntry {
  ds: DataSource;
  lastUsedAt: number;
}

const DEFAULT_MAX_SIZE = 100;
const DEFAULT_IDLE_TTL_MS = 10 * 60 * 1000;
const SWEEP_INTERVAL_MS = 60 * 1000;

@Injectable()
export class TenantDataSourceRegistry implements OnModuleDestroy {
  private readonly logger = new Logger(TenantDataSourceRegistry.name);
  private readonly cache = new Map<string, CacheEntry>();
  private readonly inflight = new Map<string, Promise<DataSource>>();
  private readonly sweeper: NodeJS.Timeout;

  constructor(private readonly metrics: MetricsService) {
    this.sweeper = setInterval(() => this.sweepIdle(), SWEEP_INTERVAL_MS);
    this.sweeper.unref?.();
    this.syncGauges();
  }

  get size(): number {
    return this.cache.size;
  }

  async acquire(
    tenantId: string,
    optionsFactory: () => Promise<DataSourceOptions> | DataSourceOptions,
  ): Promise<DataSource> {
    const existing = this.cache.get(tenantId);
    if (existing) {
      existing.lastUsedAt = Date.now();
      this.cache.delete(tenantId);
      this.cache.set(tenantId, existing);
      if (!existing.ds.isInitialized) {
        await existing.ds.initialize();
      }
      this.metrics.tenantDsAcquires.inc({ result: 'hit' });
      return existing.ds;
    }

    const pending = this.inflight.get(tenantId);
    if (pending !== undefined) {
      this.metrics.tenantDsAcquires.inc({ result: 'hit' });
      return pending;
    }

    const endTimer = this.metrics.tenantDsInitDurationSeconds.startTimer();
    const promise = (async () => {
      try {
        const options = await optionsFactory();
        const ds = new DataSource(options);
        await ds.initialize();
        this.evictIfFull();
        this.cache.set(tenantId, { ds, lastUsedAt: Date.now() });
        this.metrics.tenantDsAcquires.inc({ result: 'miss' });
        this.logger.log(`Initialized DataSource for tenant '${tenantId}'.`);
        return ds;
      } catch (err) {
        this.metrics.tenantDsInitErrors.inc();
        throw err;
      } finally {
        this.inflight.delete(tenantId);
        endTimer();
        this.syncGauges();
      }
    })();

    this.inflight.set(tenantId, promise);
    this.syncGauges();
    return promise;
  }

  async onModuleDestroy(): Promise<void> {
    clearInterval(this.sweeper);
    const entries = [...this.cache.entries()];
    this.cache.clear();
    for (let i = 0; i < entries.length; i++) {
      this.metrics.tenantDsEvictions.inc({ reason: 'shutdown' });
    }
    await Promise.allSettled(
      entries.map(([tenantId, entry]) =>
        entry.ds.isInitialized
          ? entry.ds
              .destroy()
              .catch(err =>
                this.logger.warn(
                  `Shutdown: failed to destroy DataSource for tenant '${tenantId}': ${err?.message}`,
                ),
              )
          : Promise.resolve(),
      ),
    );
    this.syncGauges();
  }

  private syncGauges(): void {
    this.metrics.tenantDsCacheSize.set(this.cache.size);
    this.metrics.tenantDsInflight.set(this.inflight.size);
  }

  private evictIfFull(): void {
    if (this.cache.size < DEFAULT_MAX_SIZE) {
      return;
    }
    const oldestKey = this.cache.keys().next().value as string | undefined;
    if (oldestKey) {
      this.evict(oldestKey, 'lru');
    }
  }

  private sweepIdle(): void {
    const now = Date.now();
    for (const [tenantId, entry] of this.cache) {
      if (now - entry.lastUsedAt > DEFAULT_IDLE_TTL_MS) {
        this.evict(tenantId, 'ttl');
      }
    }
  }

  private evict(tenantId: string, reason: 'lru' | 'ttl' | 'shutdown'): void {
    const entry = this.cache.get(tenantId);
    if (!entry) {
      return;
    }
    this.cache.delete(tenantId);
    this.metrics.tenantDsEvictions.inc({ reason });
    if (entry.ds.isInitialized) {
      entry.ds
        .destroy()
        .catch(err =>
          this.logger.warn(
            `Failed to destroy DataSource for tenant '${tenantId}' (${reason}): ${err?.message}`,
          ),
        );
    }
    this.logger.log(`Evicted DataSource for tenant '${tenantId}' (${reason}).`);
    this.syncGauges();
  }
}
