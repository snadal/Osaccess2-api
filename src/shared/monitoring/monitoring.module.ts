import { Global, Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';

import { TimeoutInterceptor } from './interceptors';

/**
 * Monitoring Module
 *
 * Centralized monitoring and control module providing:
 * - Request timeout management
 * - Performance monitoring
 * - Service availability control
 *
 * Features:
 * - Global timeout enforcement (5 seconds default)
 * - RequestTimeoutException handling
 * - Performance degradation protection
 * - Service stability monitoring
 */
@Global()
@Module({
  providers: [
    // Global Monitoring Interceptor
    TimeoutInterceptor, // Handles request timeouts
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor, // Apply timeout control globally
    },
  ],
  exports: [
    TimeoutInterceptor, // Export for potential use in other modules
  ],
})
export class ObservabilityModule {}
