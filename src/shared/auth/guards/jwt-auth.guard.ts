import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';

import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

/**
 * JWT Token authentication guard
 *
 * JWT AUTHENTICATION FLOW:
 * 1. Checks if endpoint is public (using @Public() decorator)
 * 2. If public, allows access without authentication
 * 3. If not public, executes standard Passport JWT validation
 * 4. Validates JWT token in Authorization: Bearer <token> header
 *
 * This guard is called by ApiKeyOrJwtGuard when there's no API Key or API Key validation fails
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * Main accessCredential that determines if the request can proceed
   *
   * @param context - NestJS execution context
   * @returns boolean | Promise<boolean> - true if can proceed, false if not
   */
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    // STEP 1: Check if endpoint is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      // STEP 2A: Public endpoint - allow access without authentication
      return true;
    }

    // STEP 2B: Private endpoint - execute JWT validation
    return super.canActivate(context) as boolean;
  }
}
