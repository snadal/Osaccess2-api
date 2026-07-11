import { Injectable, OnModuleInit } from '@nestjs/common';
import {
  collectDefaultMetrics,
  Counter,
  Histogram,
  Registry,
} from 'prom-client';
import { API_VERSION, metricsEnabled } from 'src/config';

const HTTP_DURATION_BUCKETS = [
  0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10, 30,
];

@Injectable()
export class MetricsService implements OnModuleInit {
  private readonly register = new Registry();

  private httpRequestsTotal?: Counter<'method' | 'route' | 'status_code'>;
  private httpRequestDurationSeconds?: Histogram<
    'method' | 'route' | 'status_code'
  >;

  onModuleInit(): void {
    if (!metricsEnabled) {
      return;
    }

    this.register.setDefaultLabels({
      service: 'osaccess2-api',
      version: API_VERSION,
    });

    collectDefaultMetrics({
      register: this.register,
      prefix: 'osaccess2_',
    });

    this.httpRequestsTotal = new Counter({
      name: 'osaccess2_http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.register],
    });

    this.httpRequestDurationSeconds = new Histogram({
      name: 'osaccess2_http_request_duration_seconds',
      help: 'HTTP request duration in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: HTTP_DURATION_BUCKETS,
      registers: [this.register],
    });
  }

  isEnabled(): boolean {
    return metricsEnabled;
  }

  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    durationSeconds: number,
  ): void {
    if (!metricsEnabled || !this.httpRequestsTotal) {
      return;
    }

    const labels = {
      method: method.toUpperCase(),
      route,
      status_code: String(statusCode),
    };

    this.httpRequestsTotal.inc(labels);
    this.httpRequestDurationSeconds?.observe(labels, durationSeconds);
  }

  async getMetrics(): Promise<string> {
    return this.register.metrics();
  }

  getContentType(): string {
    return this.register.contentType;
  }
}
