import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  NotFoundException,
  Scope,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { GetTenantUseCase } from 'src/modules/core/organization/tenant/use-cases/get-tenant/get-tenant.use-case';
import { SKIP_TENANT_VALIDATION_KEY } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { RequestUtils } from 'src/shared/common/utils';

/**
 * Tenant Validation Interceptor
 *
 * Loads the tenant from the database and assigns it to request.tenant.
 * The tenant is identified by the 'x-tenant-id' header.
 *
 * Skip this interceptor on a route with @SkipTenantValidation().
 *
 * Error semantics:
 *  - Missing x-tenant-id header           → 404 NotFoundException
 *  - Tenant not found in the database     → 404 NotFoundException
 *  - Infrastructure / DB failure          → 503 ServiceUnavailableException
 */
@Injectable({ scope: Scope.REQUEST })
export class TenantValidationInterceptor implements NestInterceptor {
  constructor(
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly reflector: Reflector,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();

    // Skip if the route or controller is decorated with @SkipTenantValidation()
    const skip = this.reflector.getAllAndOverride<boolean>(
      SKIP_TENANT_VALIDATION_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (skip) {
      request.skipTenantValidation = true;
      return next.handle();
    }

    // Skip if tenant is already loaded (e.g. from a parent interceptor invocation)
    if (request.tenant) {
      return next.handle();
    }

    const tenantId = RequestUtils.getTenantId(request);

    if (!tenantId) {
      throw new NotFoundException(
        "Tenant 'x-tenant-id' is missing. Cannot determine tenant. " +
          'Please provide it as a header.',
      );
    }

    try {
      const { data: tenant } = await this.getTenantUseCase.execute({
        includeSensitiveData: true,
      });

      request.tenant = tenant;
    } catch (error) {
      // Re-throw domain-level not-found as-is (correct 404 semantics)
      if (error instanceof NotFoundException) {
        throw error;
      }

      // Any infrastructure error (timeout, connection drop, etc.) → 503
      throw new ServiceUnavailableException(
        `Tenant service temporarily unavailable: ${error.message}`,
      );
    }

    return next.handle();
  }
}
