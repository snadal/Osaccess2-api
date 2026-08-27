import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

import { assertUpkeyApiKey, assertUpkeyTenantId } from './upkey-auth.shared';

/**
 * Upkey guest routes (hotel reservation code): `x-tenant-id` + `x-upkey-api-key`.
 * No user JWT. Pair with `@Public()` via `@UpkeyGuestAuth()`.
 */
@Injectable()
export class UpkeyGuestAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    assertUpkeyTenantId(request);
    assertUpkeyApiKey(request);
    return true;
  }
}
