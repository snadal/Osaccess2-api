import type { Request } from 'express';

import { resolveRateLimitTracker } from './resolve-rate-limit-tracker.util';

function buildRequest(
  overrides: Partial<Omit<Request, 'user'>> & {
    user?: { id?: number | string };
  } = {},
): Request {
  return {
    ip: '203.0.113.10',
    headers: {},
    query: {},
    ...overrides,
  } as Request;
}

describe('resolveRateLimitTracker', () => {
  it('uses tenant and user id when authenticated', () => {
    const tracker = resolveRateLimitTracker(
      buildRequest({
        user: { id: 42 },
        headers: { 'x-tenant-id': 'hotel-demo' },
      }),
    );

    expect(tracker).toBe('hotel-demo:user:42');
  });

  it('falls back to tenant and ip on public routes', () => {
    const tracker = resolveRateLimitTracker(
      buildRequest({
        headers: { 'x-tenant-id': 'hotel-demo' },
        ip: '203.0.113.10',
      }),
    );

    expect(tracker).toBe('hotel-demo:ip:203.0.113.10');
  });

  it('resolves tenant from query params', () => {
    const tracker = resolveRateLimitTracker(
      buildRequest({
        user: { id: 7 },
        query: { tenantId: 'from-query' },
      }),
    );

    expect(tracker).toBe('from-query:user:7');
  });

  it('uses no-tenant when tenant header is missing', () => {
    const tracker = resolveRateLimitTracker(
      buildRequest({
        user: { id: 1 },
      }),
    );

    expect(tracker).toBe('no-tenant:user:1');
  });
});
