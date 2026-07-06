import type { Request } from 'express';
import { RequestUtils } from 'src/shared/common/utils/request.util';

export function resolveRateLimitTracker(request: Request): string {
  const tenantId = RequestUtils.getTenantId(request) ?? 'no-tenant';
  const userId = (request.user as { id?: number | string } | undefined)?.id;

  if (userId !== null && userId !== undefined) {
    return `${tenantId}:user:${userId}`;
  }

  const ip = request.ip ?? 'unknown-ip';
  return `${tenantId}:ip:${ip}`;
}
