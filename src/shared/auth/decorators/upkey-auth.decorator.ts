import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';

import { UpkeyAuthGuard } from '../guards/upkey-auth.guard';

/**
 * Upkey mobile/integration routes: **three** credentials required:
 *
 * 1. `x-tenant-id` — tenant context (also validated by tenant interceptor)
 * 2. `Authorization: Bearer <jwt>` — authenticated OSAccess user (global JWT guard)
 * 3. `x-api-key` — Upkey integration key (`UPKEY_INTEGRATION_API_KEY` from env)
 *
 * Do not use `@Public()` on these routes.
 */
export function UpkeyAuth(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    UseGuards(UpkeyAuthGuard),
    ApiSecurity('bearer'),
    ApiSecurity('x-tenant-id'),
    ApiSecurity('x-api-key'),
  );
}
