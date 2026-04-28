import { SetMetadata } from '@nestjs/common';

export const SKIP_TENANT_VALIDATION_KEY = 'skipTenantValidation';

/**
 * Mark a controller or route handler to skip TenantValidationInterceptor.
 *
 * Use on endpoints that must work without a tenant context, e.g.:
 *   - Health check endpoints
 *   - Root tenant initialisation
 *   - Public registration flows
 *
 * @example
 * @SkipTenantValidation()
 * @Get('health')
 * health() { ... }
 */
export const SkipTenantValidation = (): MethodDecorator & ClassDecorator =>
  SetMetadata(SKIP_TENANT_VALIDATION_KEY, true);
