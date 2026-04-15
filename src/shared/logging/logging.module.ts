import { Global, Module, Scope } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { HttpLogsModule } from 'src/modules/core/observability/http-logs/http-logs.module';

import { ConsoleLoggerModule } from './console-logger/console-logger.module';
import { LoggingExceptionFilter } from './filters';
import { HttpResponseInterceptor } from './interceptors';

/**
 * Logging Module
 *
 * Centralized logging and tracing module providing:
 * - Global exception handling with RFC 7807 Problem Details format
 * - Unified request/response logging and trace ID injection
 * - HTTP log persistence for monitoring and debugging
 * - Structured error responses with detailed information
 *
 * Features:
 * - Automatic trace ID generation and injection for all requests
 * - Complete request/response logging with performance monitoring
 * - RFC 7807 compliant error responses
 * - Structured validation error details
 * - Performance monitoring and audit trails
 * - Service availability management
 */
@Global()
@Module({
  imports: [
    ConsoleLoggerModule, // Centralized logging functionality
    HttpLogsModule, // HTTP request/response logging persistence
  ],
  providers: [
    // Global Exception Filter
    LoggingExceptionFilter, // Global exception filter for standardized error responses
    {
      provide: APP_FILTER,
      scope: Scope.REQUEST,
      useClass: LoggingExceptionFilter, // Apply exception handling globally
    },

    // Global Interceptor
    HttpResponseInterceptor, // Unified interceptor for logging and trace ID injection
    {
      provide: APP_INTERCEPTOR,
      scope: Scope.REQUEST,
      useClass: HttpResponseInterceptor, // Apply unified logging and tracing globally
    },
  ],
  exports: [
    // Export components for potential use in other modules
    LoggingExceptionFilter,
    HttpResponseInterceptor,
    ConsoleLoggerModule,
  ],
})
export class LoggingModule {}
