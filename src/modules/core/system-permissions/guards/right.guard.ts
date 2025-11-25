import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from 'src/shared/auth/decorators/public.decorator';

import { RIGHT_KEY } from '../decorators/right.decorator';
import { PermissionCode } from '../permission.types';
import { SystemPermissionsService } from '../services/system-permissions.service';

/**
 * Right Guard
 *
 * Guard that checks if the authenticated user's role has the required permissions
 * specified by the @Right() decorator.
 *
 * FLOW:
 * 1. Checks if endpoint is public - if so, allow access
 * 2. Gets required permissions from @Right() decorator
 * 3. If no permissions required, allow access
 * 4. Gets user role from request.user
 * 5. Checks if role has all required permissions using SystemPermissionsService
 * 6. Throws UnauthorizedException if user doesn't have required permissions
 */
@Injectable()
export class RightGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly systemPermissionsService: SystemPermissionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // STEP 1: Check if endpoint is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    // STEP 2: Get required permissions from @Right() decorator
    const required =
      this.reflector.getAllAndOverride<PermissionCode[]>(RIGHT_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    // STEP 3: If no permissions required, allow access
    if (required.length === 0) {
      return true;
    }

    // STEP 4: Get user from request
    const request = context.switchToHttp().getRequest();
    const user = request.user as { role?: string } | undefined;

    if (!user || !user.role) {
      throw new UnauthorizedException(
        'User not authenticated or role not found',
      );
    }

    // STEP 5: Check if user's role has all required permissions
    const hasPermissions = await this.systemPermissionsService.hasPermissions(
      user.role,
      required,
    );

    if (!hasPermissions) {
      throw new UnauthorizedException(
        `Insufficient permissions. Required: ${required.join(', ')}`,
      );
    }

    return true;
  }
}

