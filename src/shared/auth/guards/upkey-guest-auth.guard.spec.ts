import { UnauthorizedException } from '@nestjs/common';

const TEST_UPKEY_API_KEY = 'omnitec-osaccess2-upkey-integration-api-key';

jest.mock('src/config', () => ({
  UPKEY_INTEGRATION_API_KEY: TEST_UPKEY_API_KEY,
}));

import { UpkeyGuestAuthGuard } from './upkey-guest-auth.guard';

describe('UpkeyGuestAuthGuard', () => {
  const guard = new UpkeyGuestAuthGuard();

  function contextWithHeaders(options: { apiKey?: string; tenantId?: string }) {
    const request: { headers: Record<string, string> } = { headers: {} };
    if (options.apiKey !== undefined) {
      request.headers['x-upkey-api-key'] = options.apiKey;
    }
    if (options.tenantId !== undefined) {
      request.headers['x-tenant-id'] = options.tenantId;
    }
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    };
  }

  it('accepts valid tenant and Upkey API key without a user', () => {
    const ctx = contextWithHeaders({
      apiKey: TEST_UPKEY_API_KEY,
      tenantId: 'demo',
    }) as any;

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('rejects missing x-tenant-id', () => {
    const ctx = contextWithHeaders({
      apiKey: TEST_UPKEY_API_KEY,
    }) as any;

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('rejects missing x-upkey-api-key', () => {
    const ctx = contextWithHeaders({
      tenantId: 'demo',
    }) as any;

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('rejects invalid x-upkey-api-key', () => {
    const ctx = contextWithHeaders({
      apiKey: 'wrong-key',
      tenantId: 'demo',
    }) as any;

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });
});
