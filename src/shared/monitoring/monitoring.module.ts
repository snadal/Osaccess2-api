import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';

import { TimeoutInterceptor } from './interceptors';
import {
  HttpMetricsInterceptor,
  MetricsAuthGuard,
  MetricsController,
  MetricsService,
} from './metrics';

/**
 * Monitoring Module
 *
 * Centralized monitoring and control module providing:
 * - Request timeout management
 * - Prometheus metrics (GET /v1/metrics)
 * - Performance monitoring
 * - Service availability control
 *
 * Features:
 * - Global timeout enforcement (30 seconds)
 * - HTTP request counters and latency histograms (prom-client)
 * - Default Node.js/process metrics with osaccess2_ prefix
 * - RequestTimeoutException handling
 */
@Global()
@Module({
  controllers: [MetricsController],
  providers: [
    MetricsService,
    MetricsAuthGuard,
    TimeoutInterceptor,
    HttpMetricsInterceptor,
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpMetricsInterceptor,
    },
  ],
  exports: [TimeoutInterceptor, MetricsService, HttpMetricsInterceptor],
})
export class ObservabilityModule {}
