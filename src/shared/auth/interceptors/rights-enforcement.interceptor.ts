import {
  CallHandler,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import {
  isPrivilegedRoleName,
  resolveRoleName,
} from 'src/modules/core/iam/iam-privileged-role';
import { isRootRoleName } from 'src/modules/core/iam/iam-root-protection';
import {
  expandRights,
  requiresRootOnlyRights,
  type RightKey,
} from 'src/modules/core/iam/rights/rights-catalog';

import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { REQUIRE_RIGHTS_KEY } from '../decorators/require-rights.decorator';

/**
 * Enforces @RequireRights after UserValidationInterceptor has loaded role + rights.
 * Guards run before interceptors, so JWT requests only have role name as a string until then.
 */
@Injectable()
export class RightsEnforcementInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return next.handle();
    }

    const requiredRights = this.reflector.getAllAndOverride<RightKey[]>(
      REQUIRE_RIGHTS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRights?.length) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Authenticated user required.');
    }

    const roleName = resolveRoleName(user.role);

    if (requiresRootOnlyRights(requiredRights)) {
      if (!isRootRoleName(roleName)) {
        throw new ForbiddenException(
          'HTTP logs access is restricted to the root role.',
        );
      }
      return next.handle();
    }

    if (isPrivilegedRoleName(roleName)) {
      return next.handle();
    }

    const roleEntity =
      typeof user.role === 'object' &&
      user.role !== null &&
      user.role !== undefined
        ? user.role
        : null;
    const granted = expandRights(roleEntity?.rights ?? []);

    const hasAll = requiredRights.every(right => granted.includes(right));
    if (!hasAll) {
      throw new ForbiddenException(
        `Missing required rights: ${requiredRights.join(', ')}`,
      );
    }

    return next.handle();
  }
}
