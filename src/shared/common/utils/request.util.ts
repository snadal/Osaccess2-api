import type { Request } from 'express';

/**
 * Request Utilities
 *
 * Provides utility functions for working with HTTP requests
 */

/**
 * Normalizes x-tenant-id by checking both headers and query parameters
 * Supports 'x-tenant-id' header and query parameters ('x-tenant-id' or 'tenantId')
 * If found in query params, adds it to headers for consistency
 *
 * @param request - Express request object
 * @returns The tenant ID if found, or undefined if not found
 *
 * @example
 * const tenantId = RequestUtils.getTenantId(request);
 * if (!tenantId) {
 *   throw new NotFoundException('Tenant ID is required');
 * }
 */
export class RequestUtils {
  /**
   * Gets tenant ID from headers or query parameters
   * Supports both 'x-tenant-id' header and query parameters ('x-tenant-id' or 'tenantId')
   * If found in query params, adds it to headers for consistency
   *
   * @param request - Express request object
   * @returns The tenant ID if found, or undefined if not found
   */
  static getTenantId(request: Request): string | undefined {
    // First, try to get from headers
    let tenantId = request.headers['x-tenant-id'] as string | undefined;

    // If not in headers, check query parameters
    if (!tenantId) {
      tenantId =
        (request.query['x-tenant-id'] as string | undefined) ||
        (request.query['tenantId'] as string | undefined);
    }

    // If found in query params, add to headers for consistency
    if (tenantId && !request.headers['x-tenant-id']) {
      request.headers['x-tenant-id'] = tenantId;
    }

    return tenantId;
  }

  /**
   * Normalizes x-tenant-id in the request (mutates the request object)
   * This is a convenience accessCredential that calls getTenantId and ensures it's in headers
   *
   * @param request - Express request object
   * @returns The tenant ID if found, or undefined if not found
   */
  static normalizeTenantId(request: Request): string | undefined {
    return this.getTenantId(request);
  }
}
