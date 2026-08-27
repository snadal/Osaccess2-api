export type XTenantIdLookup =
  | { kind: 'id'; id: number }
  | { kind: 'subdomain'; subdomain: string };

const DECIMAL_TENANT_ID = /^\d+$/;

/**
 * `x-tenant-id` is either an OSAdmin tenant **id** (digits only) or a **subdomain**.
 * Upkey guest tokens encode the id as base 36 (`00A` → 10); Upkey must send the
 * decoded decimal in this header (`10`), never the base-36 ref.
 */
export function resolveXTenantId(raw: string): XTenantIdLookup {
  const value = raw.trim();
  if (DECIMAL_TENANT_ID.test(value)) {
    return { kind: 'id', id: parseInt(value, 10) };
  }
  return { kind: 'subdomain', subdomain: value };
}

/** Same OSAdmin tenant (`001` / `1`) shares one DataSource pool. */
export function tenantDataSourceCacheKey(raw: string): string {
  const lookup = resolveXTenantId(raw);
  return lookup.kind === 'id'
    ? `id:${lookup.id}`
    : `subdomain:${lookup.subdomain}`;
}
