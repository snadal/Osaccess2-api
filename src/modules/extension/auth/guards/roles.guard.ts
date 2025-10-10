import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ROLES_KEY } from 'src/modules/extension/auth/decorators/roles.decorator';
import { CustomRequest } from 'src/modules/extension/auth/dtos/custom-request.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<
      USER_ENTITY_ROLE_ENUM[]
    >(ROLES_KEY, [context.getHandler(), context.getClass()]);

    const { user, skipRolesGuard } = context
      .switchToHttp()
      .getRequest<CustomRequest>();

    // Skip role check if it's an API key request or is public.
    if (skipRolesGuard) {
      return true;
    }

    // Global Root and Admin access: always allowed.
    if (
      user &&
      (user.role === USER_ENTITY_ROLE_ENUM.ROOT ||
        user.role === USER_ENTITY_ROLE_ENUM.ADMIN)
    ) {
      return true;
    }

    // Deny access if no explicit roles are set.
    if (!requiredRoles || requiredRoles.length === 0) {
      return false;
    }

    // Allow if the "Any" role is set explicitly.
    if (requiredRoles.includes(USER_ENTITY_ROLE_ENUM.ANY)) {
      return true; // Allows anyone authenticated.
    }

    // Regular role checking
    return user && requiredRoles.includes(user.role);
  }
}
