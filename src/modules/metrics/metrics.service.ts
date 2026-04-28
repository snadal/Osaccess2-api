import { Injectable } from '@nestjs/common';
import {
  collectDefaultMetrics,
  Counter,
  Gauge,
  Histogram,
  Registry,
} from 'prom-client';

@Injectable()
export class MetricsService {
  readonly registry: Registry;

  readonly tenantDsAcquires: Counter<'result'>;
  readonly tenantDsEvictions: Counter<'reason'>;
  readonly tenantDsInitDurationSeconds: Histogram<string>;
  readonly tenantDsInitErrors: Counter<string>;
  readonly tenantDsCacheSize: Gauge<string>;
  readonly tenantDsInflight: Gauge<string>;

  constructor() {
    this.registry = new Registry();
    collectDefaultMetrics({ register: this.registry });

    this.tenantDsAcquires = new Counter({
      name: 'tenant_ds_acquires_total',
      help: 'Total DataSource acquires broken down by cache result.',
      labelNames: ['result'] as const,
      registers: [this.registry],
    });

    this.tenantDsEvictions = new Counter({
      name: 'tenant_ds_evictions_total',
      help: 'Total DataSource evictions broken down by reason.',
      labelNames: ['reason'] as const,
      registers: [this.registry],
    });

    this.tenantDsInitDurationSeconds = new Histogram({
      name: 'tenant_ds_init_duration_seconds',
      help: 'Time spent initializing a tenant DataSource (credential fetch + pool init).',
      buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10],
      registers: [this.registry],
    });

    this.tenantDsInitErrors = new Counter({
      name: 'tenant_ds_init_errors_total',
      help: 'Total DataSource initialization errors.',
      registers: [this.registry],
    });

    this.tenantDsCacheSize = new Gauge({
      name: 'tenant_ds_cache_size',
      help: 'Current number of cached tenant DataSources.',
      registers: [this.registry],
    });

    this.tenantDsInflight = new Gauge({
      name: 'tenant_ds_inflight',
      help: 'Current number of in-flight DataSource initializations.',
      registers: [this.registry],
    });
  }

  get contentType(): string {
    return this.registry.contentType;
  }

  async render(): Promise<string> {
    return this.registry.metrics();
  }
}
