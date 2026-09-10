import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';

/** Callers allowed to hit remigrate (browser Origin / explicit Origin header). */
export const REMIGRATE_ALLOWED_ORIGINS = [
  'http://migration.osadmin.cloud',
  'https://migration.osadmin.cloud',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
] as const;

function normalizeOrigin(value: string | undefined): string | null {
  if (!value?.trim()) {
    return null;
  }
  try {
    const url = new URL(value.trim());
    return `${url.protocol}//${url.host}`;
  } catch {
    return value.trim().replace(/\/$/, '');
  }
}

function resolveRequestOrigin(request: Request): string | null {
  const originHeader = request.headers.origin;
  if (typeof originHeader === 'string') {
    return normalizeOrigin(originHeader);
  }

  const referer = request.headers.referer;
  if (typeof referer === 'string') {
    return normalizeOrigin(referer);
  }

  return null;
}

/**
 * Remigrate is for migration-api / migration.osadmin.cloud only.
 * - If Origin/Referer is present → must match allowlist.
 * - If absent (typical server-to-server fetch) → allowed; JWT Root still required.
 */
@Injectable()
export class RemigrateAllowedOriginGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = resolveRequestOrigin(request);

    if (!origin) {
      return true;
    }

    const allowed = REMIGRATE_ALLOWED_ORIGINS.some(
      allowedOrigin => allowedOrigin === origin,
    );

    if (!allowed) {
      throw new ForbiddenException(
        `Remigrate is only allowed from migration callers (${REMIGRATE_ALLOWED_ORIGINS.join(', ')}). Got origin: ${origin}`,
      );
    }

    return true;
  }
}
