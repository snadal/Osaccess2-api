import {
  resolveXTenantId,
  tenantDataSourceCacheKey,
} from './resolve-x-tenant-id.util';

describe('resolveXTenantId', () => {
  it('treats digits-only values as OSAdmin tenant id (decimal)', () => {
    expect(resolveXTenantId('10')).toEqual({ kind: 'id', id: 10 });
    expect(resolveXTenantId('001')).toEqual({ kind: 'id', id: 1 });
    expect(resolveXTenantId(' 42 ')).toEqual({ kind: 'id', id: 42 });
  });

  it('treats any non-digit value as subdomain (including base-36 refs)', () => {
    expect(resolveXTenantId('demo')).toEqual({
      kind: 'subdomain',
      subdomain: 'demo',
    });
    expect(resolveXTenantId('retama13')).toEqual({
      kind: 'subdomain',
      subdomain: 'retama13',
    });
    expect(resolveXTenantId('00A')).toEqual({
      kind: 'subdomain',
      subdomain: '00A',
    });
  });
});

describe('tenantDataSourceCacheKey', () => {
  it('canonicalizes padded decimal ids so 001 and 1 share a pool', () => {
    expect(tenantDataSourceCacheKey('001')).toBe('id:1');
    expect(tenantDataSourceCacheKey('1')).toBe('id:1');
  });

  it('keeps subdomain keys distinct from numeric ids', () => {
    expect(tenantDataSourceCacheKey('demo')).toBe('subdomain:demo');
    expect(tenantDataSourceCacheKey('10')).toBe('id:10');
  });
});
