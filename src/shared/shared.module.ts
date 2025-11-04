import { Global, Module } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { CommonModule } from './common/common.module';
import { LoggingModule } from './logging/logging.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { ValidationModule } from './validation/validation.module';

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
 * - ValidationModule: Request validation and transformation
 * - LoggingModule: Logging, tracing, and error handling
 * - MonitoringModule: Performance monitoring and timeouts
 * - CommonModule: Shared DTOs, decorators, and utilities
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
    ValidationModule, // Request validation and transformation
    LoggingModule, // Logging, tracing, and error handling
    MonitoringModule, // Performance monitoring and timeouts
    CommonModule, // Shared DTOs, decorators, and utilities
  ],
  providers: [
    // No additional providers - all functionality is provided by sub-modules
  ],
  exports: [
    // Export all sub-modules for potential use in other modules
    AuthModule,
    ValidationModule,
    LoggingModule,
    MonitoringModule,
    CommonModule,
  ],
})
export class SharedModule {}
