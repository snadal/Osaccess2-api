import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'crypto';
import { UPKEY_INTEGRATION_API_KEY } from 'src/config';

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Upkey integration layer: validates `x-api-key` matches `UPKEY_INTEGRATION_API_KEY`.
 *
 * Must be used together with global JWT auth (do not mark route `@Public()`):
 * the mobile client must send **tenant** (`x-tenant-id`), **user JWT** (`Authorization: Bearer`),
 * and **Upkey integration key** (`x-api-key`).
 */
@Injectable()
export class UpkeyAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'] as string | undefined;
    const tenantId = request.headers['x-tenant-id'] as string | undefined;

    if (!tenantId?.trim()) {
      throw new UnauthorizedException(
        'Tenant is required (x-tenant-id header)',
      );
    }

    if (!apiKey) {
      throw new UnauthorizedException(
        'Upkey API key is required (x-api-key header)',
      );
    }

    if (!timingSafeEqualString(apiKey, UPKEY_INTEGRATION_API_KEY)) {
      throw new UnauthorizedException('Invalid Upkey API key');
    }

    if (!request.user) {
      throw new UnauthorizedException(
        'User JWT is required (Authorization: Bearer)',
      );
    }

    return true;
  }
}
