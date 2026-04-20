import { RequestContextService } from './request-context.service';

describe('RequestContextService', () => {
  function buildRequest(overrides: Record<string, unknown> = {}) {
    return {
      headers: { 'x-tenant-id': 'demo' },
      query: {},
      path: '/api/v1/users',
      user: undefined,
      tenant: undefined,
      traceId: undefined,
      ...overrides,
    } as any;
  }

  it('exposes tenantId from x-tenant-id header', () => {
    const svc = new RequestContextService(buildRequest());
    expect(svc.tenantId).toBe('demo');
  });

  it('exposes tenantId from query param when header is absent', () => {
    const req = buildRequest({ headers: {}, query: { tenantId: 'acme' } });
    const svc = new RequestContextService(req);
    expect(svc.tenantId).toBe('acme');
  });

  it('returns undefined tenantId when neither header nor query provided', () => {
    const svc = new RequestContextService(
      buildRequest({ headers: {}, query: {} }),
    );
    expect(svc.tenantId).toBeUndefined();
  });

  it('exposes currentUser from request.user', () => {
    const user = { id: 1, name: 'Alice' } as any;
    const svc = new RequestContextService(buildRequest({ user }));
    expect(svc.currentUser).toBe(user);
  });

  it('exposes tenant from request.tenant', () => {
    const tenant = { id: 'demo', name: 'Demo Hotel' } as any;
    const svc = new RequestContextService(buildRequest({ tenant }));
    expect(svc.tenant).toBe(tenant);
  });

  it('exposes traceId from request.traceId', () => {
    const svc = new RequestContextService(buildRequest({ traceId: 'abc-123' }));
    expect(svc.traceId).toBe('abc-123');
  });

  it('exposes request path', () => {
    const svc = new RequestContextService(
      buildRequest({ path: '/api/v1/test' }),
    );
    expect(svc.path).toBe('/api/v1/test');
  });
});
