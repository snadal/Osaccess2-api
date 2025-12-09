import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { GetTenantUseCase } from 'src/modules/core/tenant/use-cases/get-tenant/get-tenant.use-case';
import { RequestUtils } from 'src/shared/common/utils';

/**
 * Tenant Validation Interceptor
 *
 * This interceptor loads the tenant from the database and assigns it to the request object.
 * The tenant is identified by the 'x-tenant-id' header or query parameter.
 *
 * FLOW:
 * 1. Executes early in the request lifecycle
 * 2. Reads tenant ID from 'x-tenant-id' header (preferred) or query parameter ('x-tenant-id' or 'tenantId')
 * 3. If found in query params, adds it to headers for consistency
 * 4. Uses GetTenantUseCase to load tenant from database
 * 5. Assigns tenant to request.tenant
 * 6. Throws NotFoundException if tenant not found
 */
@Injectable({ scope: Scope.REQUEST })
export class TenantValidationInterceptor implements NestInterceptor {
  constructor(private readonly getTenantUseCase: GetTenantUseCase) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();

    // Skip tenant loading if already loaded
    if (request.tenant) {
      return next.handle();
    }

    // Skip tenant loading for health check endpoint
    if (request.path === '/api/v1/extensions/health') {
      return next.handle();
    }

    // Skip tenant loading for root tenant initialize endpoint
    // This endpoint is used to create/initialize the tenant, so it doesn't need the tenant loaded
    if (request.path === '/api/v1/extensions/root/tenant/initialize') {
      return next.handle();
    }

    // Get tenant ID from header or query parameters (normalized)
    const tenantId = RequestUtils.getTenantId(request);

    if (!tenantId) {
      throw new NotFoundException(
        "Tenant 'x-tenant-id' is missing. Cannot determine tenant. Please provide it as a header or query parameter.",
      );
    }

    try {
      // Use GetTenantUseCase to load tenant with sensitive fields
      const { data: tenant } = await this.getTenantUseCase.execute({
        includeSensitiveData: true, // Include sensitive fields (omnilockHotelData, cardEncoderSectors, etc.)
      });

      // Assign tenant to request
      request.tenant = tenant;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(
        `Failed to load tenant on interceptor: ${error.message}`,
      );
    }

    // Continue with the request
    return next.handle();
  }
}
