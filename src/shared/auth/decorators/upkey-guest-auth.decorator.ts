import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';

import { UpkeyGuestAuthGuard } from '../guards/upkey-guest-auth.guard';
import { Public } from './public.decorator';

/**
 * Upkey guest routes (no staff JWT): reservation code is the identity.
 *
 * 1. `@Public()` — skip global JWT / user `x-api-key`
 * 2. `x-tenant-id` — tenant context (also loaded by tenant interceptor)
 * 3. `x-upkey-api-key` — Upkey integration key (`UPKEY_INTEGRATION_API_KEY`)
 */
export function UpkeyGuestAuth(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    Public() as MethodDecorator & ClassDecorator,
    UseGuards(UpkeyGuestAuthGuard),
    ApiSecurity('x-tenant-id'),
    ApiSecurity('x-upkey-api-key'),
  );
}
