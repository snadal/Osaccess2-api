import { Global, Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { CommonModule } from './common/common.module';
import { LoggingModule } from './logging/logging.module';
import { ObservabilityModule } from './monitoring/monitoring.module';
import { PipesModule } from './pipes/pipes.module';
import { RateLimitModule } from './rate-limit/rate-limit.module';

/**
 * Shared Module - Main Global Module
 *
 * Centralized shared functionality module that provides common services
 * across the entire application. This module orchestrates all shared
 * functionality including authentication, validation, logging, monitoring,
 * and common resources.
 *
 * Architecture:
 * - AuthModule: Authentication and authorization
 * - PipesModule: Request validation and transformation
 * - LoggingModule: Logging, tracing, and error handling
 * - ObservabilityModule: Performance monitoring and timeouts
 * - CommonModule: Shared DTOs, decorators, and utilities
 * - RateLimitModule: Global per-user rate limiting (after auth guards)
 *
 * Benefits:
 * - Single point of configuration for all shared functionality
 * - Consistent behavior across all modules
 * - Centralized maintenance and updates
 * - Clear separation of concerns
 * - Easy testing and mocking
 */
@Global()
@Module({
  imports: [
    // Core functionality modules
    AuthModule, // Authentication and authorization system
    RateLimitModule, // Per-user rate limiting (registered after auth guards)
    PipesModule, // Request validation and transformation
    LoggingModule, // Logging, tracing, and error handling
    ObservabilityModule, // Performance monitoring and timeouts
    CommonModule, // Shared DTOs, decorators, and utilities
  ],
  providers: [
    // No additional providers - all functionality is provided by sub-modules
  ],
  exports: [
    // Export all sub-modules for potential use in other modules
    AuthModule,
    PipesModule,
    LoggingModule,
    ObservabilityModule,
    CommonModule,
  ],
})
export class SharedModule {}
