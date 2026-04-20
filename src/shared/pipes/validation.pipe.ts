import {
  ArgumentMetadata,
  BadRequestException,
  Inject,
  Injectable,
  PipeTransform,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { Request } from 'express';
import { RequestUtils } from 'src/shared/common/utils';

/**
 * Custom ValidationPipe with enhanced error handling and formatting
 *
 * Features:
 * - Transforms payloads to DTO instances automatically
 * - Whitelists only defined properties, rejects unknown ones
 * - Formats validation errors into structured messages
 * - Sanitizes authentication parameters from validation
 * - Provides detailed error messages for better debugging
 * - Supports x-tenant-id from both headers and query parameters
 */
@Injectable({ scope: Scope.REQUEST })
export class ValidationPipe implements PipeTransform<any> {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  async transform(value: any, { metatype }: ArgumentMetadata): Promise<any> {
    // Normalize x-tenant-id: if present in query params but not in headers, add to headers
    RequestUtils.normalizeTenantId(this.request);
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    // Remove authentication parameters from validation
    // These are handled by authentication guards, not DTOs
    const sanitizedValue = this.sanitizeAuthParams(value);
    if (sanitizedValue === undefined || sanitizedValue === null) {
      throw new BadRequestException({
        message: ['Request body is required'],
        error: 'Validation failed',
      });
    }

    const object = plainToClass(metatype, sanitizedValue);
    const errors = await validate(object, {
      whitelist: true, // Only allow properties defined in DTO
      forbidNonWhitelisted: true, // Throw error for unknown properties
      transform: true, // Apply transformations
      validationError: { target: false }, // Don't include validated object in errors
    });

    if (errors.length > 0) {
      // Format validation errors into structured messages
      const errorMessages = errors.map(error => {
        const constraints = error.constraints;
        if (constraints) {
          return Object.values(constraints).join(', ');
        }
        return `${error.property}: validation failed`;
      });

      throw new BadRequestException({
        message: errorMessages,
        error: 'Validation failed',
      });
    }

    return object;
  }

  /**
   * Determines if the metatype should be validated
   * Skips validation for primitive types that don't need DTO validation
   */
  private toValidate(metatype: new (...args: any[]) => any): boolean {
    const types: Array<new (...args: any[]) => any> = [
      String,
      Boolean,
      Number,
      Array,
      Object,
    ];
    return !types.includes(metatype);
  }

  /**
   * Remove authentication parameters that should not be validated
   * These parameters are handled by authentication guards, not DTOs
   */
  private sanitizeAuthParams(value: any): any {
    if (!value || typeof value !== 'object') {
      return value;
    }

    const sanitized = { ...value };

    // Remove API AccessKey authentication parameters
    delete sanitized.apiAccessKey;

    // Remove JWT authentication parameters
    delete sanitized.accessToken;

    // Remove any other authentication-related parameters
    delete sanitized.token;
    delete sanitized.bearer;

    return sanitized;
  }
}
