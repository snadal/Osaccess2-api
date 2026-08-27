import { UnauthorizedException } from '@nestjs/common';
import { UPKEY_INTEGRATION_API_KEY } from 'src/config';
import { timingSafeEqualString } from 'src/shared/common/utils/timing-safe-equal.util';

interface RequestWithHeaders {
  headers?: Record<string, unknown>;
}

function headerValue(
  request: RequestWithHeaders,
  name: string,
): string | undefined {
  const value = request.headers?.[name];
  return typeof value === 'string' ? value : undefined;
}

export function assertUpkeyTenantId(request: RequestWithHeaders): void {
  const tenantId = headerValue(request, 'x-tenant-id');
  if (!tenantId?.trim()) {
    throw new UnauthorizedException('Tenant is required (x-tenant-id header)');
  }
}

export function assertUpkeyApiKey(request: RequestWithHeaders): void {
  const upkeyApiKey = headerValue(request, 'x-upkey-api-key');

  if (!upkeyApiKey) {
    throw new UnauthorizedException(
      'Upkey API key is required (x-upkey-api-key header)',
    );
  }

  if (!timingSafeEqualString(upkeyApiKey, UPKEY_INTEGRATION_API_KEY)) {
    throw new UnauthorizedException('Invalid Upkey API key');
  }
}
