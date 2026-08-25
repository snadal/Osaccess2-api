import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { resolveRoleName } from 'src/modules/core/iam/iam-privileged-role';
import { isRootRoleName } from 'src/modules/core/iam/iam-root-protection';

import { assertUpkeyApiKey, assertUpkeyTenantId } from './upkey-auth.shared';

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

    assertUpkeyTenantId(request);

    if (!request.user) {
      throw new UnauthorizedException(
        'User authentication is required (Authorization: Bearer or x-api-key header)',
      );
    }

    if (isRootRoleName(resolveRoleName(request.user.role))) {
      return true;
    }

    assertUpkeyApiKey(request);
    return true;
  }
}
