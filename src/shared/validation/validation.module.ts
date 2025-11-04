import { Global, Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';

import { ValidationPipe } from './pipes';

/**
 * Validation Module
 *
 * Centralized validation module providing:
 * - Enhanced request validation with structured error formatting
 * - DTO transformation and validation
 * - Whitelist validation (reject unknown properties)
 * - Sanitization of authentication parameters
 * - Detailed error messages for better debugging
 *
 * Features:
 * - Automatic DTO validation on all requests
 * - RFC 7807 compliant error responses
 * - Property whitelisting and forbidden property detection
 * - Authentication parameter sanitization
 * - Structured validation error messages
 */
@Global()
@Module({
  providers: [
    // Global Validation Pipe
    ValidationPipe, // Enhanced validation with structured error formatting
    {
      provide: APP_PIPE,
      useClass: ValidationPipe, // Apply validation globally to all requests
    },
  ],
  exports: [
    ValidationPipe, // Export for potential use in other modules
  ],
})
export class ValidationModule {}
