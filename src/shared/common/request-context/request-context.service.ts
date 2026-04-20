import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { RequestUtils } from 'src/shared/common/utils/request.util';

/**
 * RequestContextService
 *
 * Centralizes access to HTTP request context (user, tenant, traceId, tenantId).
 * Use cases and services should inject this instead of @Inject(REQUEST) directly,
 * which keeps business logic decoupled from the HTTP transport layer and makes
 * unit testing possible without a live Request object.
 *
 * Scope.REQUEST ensures a fresh instance per HTTP request.
 */
@Injectable({ scope: Scope.REQUEST })
export class RequestContextService {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  /** Authenticated user set by JwtStrategy / LocalStrategy */
  get currentUser(): User | undefined {
    // Cast needed: Express augments request.user as Express.User (passport interface);
    // our src/types/express.d.ts overrides it to AppUser but the types may diverge
    // in test environments where the ambient declaration file isn't loaded.
    return this.request.user as unknown as User | undefined;
  }

  /** Tenant loaded by TenantValidationInterceptor */
  get tenant(): Tenant | undefined {
    return (this.request as any).tenant as Tenant | undefined;
  }

  /** Tenant subdomain from x-tenant-id header or query param */
  get tenantId(): string | undefined {
    return RequestUtils.getTenantId(this.request);
  }

  /** Correlation/trace ID set by TraceIdMiddleware */
  get traceId(): string | undefined {
    return (this.request as any).traceId as string | undefined;
  }

  /** Raw request path, useful for conditional logic */
  get path(): string {
    return this.request.path;
  }

  /**
   * True when the route is decorated with @SkipTenantValidation().
   * Set by TenantValidationInterceptor before the handler runs.
   * Use this instead of checking request.path directly in infrastructure code.
   */
  get isSkipTenantValidation(): boolean {
    return (this.request as any).skipTenantValidation === true;
  }
}
