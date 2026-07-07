import { UnauthorizedException } from '@nestjs/common';

const TEST_UPKEY_API_KEY = 'omnitec-osaccess2-upkey-integration-api-key';

jest.mock('src/config', () => ({
  UPKEY_INTEGRATION_API_KEY: TEST_UPKEY_API_KEY,
}));

import { UpkeyAuthGuard } from './upkey-auth.guard';

describe('UpkeyAuthGuard', () => {
  const guard = new UpkeyAuthGuard();

  function contextWithHeaders(options: {
    apiKey?: string;
    tenantId?: string;
    user?: unknown;
  }) {
    const request: {
      headers: Record<string, string>;
      user?: unknown;
    } = {
      headers: {},
      user: options.user,
    };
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
      request,
    };
  }

  it('accepts valid tenant, Upkey API key, and authenticated user', () => {
    const ctx = contextWithHeaders({
      apiKey: TEST_UPKEY_API_KEY,
      tenantId: 'demo',
      user: { id: 1, authType: 'jwt' },
    }) as any;

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('rejects missing x-tenant-id', () => {
    const ctx = contextWithHeaders({
      apiKey: TEST_UPKEY_API_KEY,
      user: { id: 1 },
    }) as any;

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('accepts root user without x-upkey-api-key', () => {
    const ctx = contextWithHeaders({
      tenantId: 'demo',
      user: { id: 1, role: 'root' },
    }) as any;

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('accepts root user when role is a Role entity', () => {
    const ctx = contextWithHeaders({
      tenantId: 'demo',
      user: { id: 1, role: { name: 'ROOT' } },
    }) as any;

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('rejects missing x-upkey-api-key for non-root users', () => {
    const ctx = contextWithHeaders({
      tenantId: 'demo',
      user: { id: 1, role: 'admin' },
    }) as any;

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('rejects invalid x-upkey-api-key for non-root users', () => {
    const ctx = contextWithHeaders({
      apiKey: 'wrong-key',
      tenantId: 'demo',
      user: { id: 1, role: 'admin' },
    }) as any;

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('rejects when user is not on request', () => {
    const ctx = contextWithHeaders({
      apiKey: TEST_UPKEY_API_KEY,
      tenantId: 'demo',
    }) as any;

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });
});
