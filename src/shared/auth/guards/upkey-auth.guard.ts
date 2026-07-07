import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'crypto';
import { UPKEY_INTEGRATION_API_KEY } from 'src/config';
import { resolveRoleName } from 'src/modules/core/iam/iam-privileged-role';
import { isRootRoleName } from 'src/modules/core/iam/iam-root-protection';

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Upkey integration layer: validates `x-upkey-api-key` matches `UPKEY_INTEGRATION_API_KEY`.
 *
 * Used with global auth (do not mark route `@Public()`): tenant (`x-tenant-id`),
 * user JWT or user API key (`x-api-key`, via `@ApiKey()` on `@UpkeyAuth()`),
 * and Upkey integration key (`x-upkey-api-key`) unless the user has the root role.
 */
@Injectable()
export class UpkeyAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const upkeyApiKey = request.headers['x-upkey-api-key'] as
      | string
      | undefined;
    const tenantId = request.headers['x-tenant-id'] as string | undefined;

    if (!tenantId?.trim()) {
      throw new UnauthorizedException(
        'Tenant is required (x-tenant-id header)',
      );
    }

    if (!request.user) {
      throw new UnauthorizedException(
        'User authentication is required (Authorization: Bearer or x-api-key header)',
      );
    }

    if (isRootRoleName(resolveRoleName(request.user.role))) {
      return true;
    }

    if (!upkeyApiKey) {
      throw new UnauthorizedException(
        'Upkey API key is required (x-upkey-api-key header)',
      );
    }

    if (!timingSafeEqualString(upkeyApiKey, UPKEY_INTEGRATION_API_KEY)) {
      throw new UnauthorizedException('Invalid Upkey API key');
    }

    return true;
  }
}
