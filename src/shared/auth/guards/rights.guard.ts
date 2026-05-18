import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';

/**
 * @deprecated Rights are enforced in {@link RightsEnforcementInterceptor} (after user DB load).
 * Kept as a no-op so existing imports do not break; removed from APP_GUARD.
 */
@Injectable()
export class RightsGuard implements CanActivate {
  canActivate(_context: ExecutionContext): boolean {
    return true;
  }
}
