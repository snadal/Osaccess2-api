import { Global, Module } from '@nestjs/common';

/**
 * Common Module
 *
 * Centralized common resources module providing:
 * - Standard DTOs for consistent API responses
 * - Common decorators for documentation and configuration
 * - Utility functions for common operations
 * - Shared types and interfaces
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
  providers: [
    // No providers needed - this module only exports common resources
  ],
  exports: [
    // Export all common resources for use across the application
    // DTOs, decorators, and utils are exported through their respective index files
  ],
})
export class CommonModule {}
