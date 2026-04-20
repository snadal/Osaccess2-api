import { Global, Module } from '@nestjs/common';

import { RequestContextService } from './request-context/request-context.service';

/**
 * Common Module
 *
 * Centralized common resources module providing:
 * - Standard DTOs for consistent API responses
 * - Common decorators for documentation and configuration
 * - Utility functions for common operations
 * - Shared types and interfaces
 * - RequestContextService: centralizes access to user, tenant, traceId per request
 *
 * Features:
 * - Standardized response formats (list, single, delete, restore)
 * - Consistent pagination handling
 * - Swagger documentation helpers
 * - Common utility functions
 * - Type-safe response structures
 */
@Global()
@Module({
  providers: [RequestContextService],
  exports: [RequestContextService],
})
export class CommonModule {}
