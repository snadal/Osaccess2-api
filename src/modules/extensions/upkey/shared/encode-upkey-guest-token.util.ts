/** Max OSAdmin tenant id that fits in 3 base-36 chars. */
export const UPKEY_GUEST_TOKEN_MAX_OSADMIN_ID = 36 ** 3 - 1;

export const DEFAULT_OSACCESS_PUBLIC_API_ORIGIN = 'https://api.osaccess.cloud';

/**
 * Guest token `{tenantRef}-{policyCode}` (FEATURE_319).
 * `tenantRef` is the OSAdmin tenant id in base 36, uppercase, padded to 3 chars.
 * Never encode local `Tenant.id` or `x-tenant-id`.
 */
export function encodeUpkeyGuestToken(
  osadminTenantId: number,
  policyCode: string,
): string {
  if (
    !Number.isInteger(osadminTenantId) ||
    osadminTenantId < 1 ||
    osadminTenantId > UPKEY_GUEST_TOKEN_MAX_OSADMIN_ID
  ) {
    throw new Error(
      `osadminTenantId must be an integer between 1 and ${UPKEY_GUEST_TOKEN_MAX_OSADMIN_ID}`,
    );
  }

  const code = policyCode.trim();
  if (!code) {
    throw new Error('policyCode is required');
  }

  const tenantRef = osadminTenantId.toString(36).toUpperCase().padStart(3, '0');
  return `${tenantRef}-${code}`;
}

/** OSAdmin tenant id from `{tenantRef}-{policyCode}`. Null if the token is not usable. */
export function decodeUpkeyGuestTokenOsadminTenantId(
  token: string,
): number | null {
  const tenantRef = token.trim().split('-')[0] ?? '';
  if (!/^[0-9A-Z]{1,3}$/i.test(tenantRef)) {
    return null;
  }

  const osadminTenantId = parseInt(tenantRef, 36);
  if (
    !Number.isInteger(osadminTenantId) ||
    osadminTenantId < 1 ||
    osadminTenantId > UPKEY_GUEST_TOKEN_MAX_OSADMIN_ID
  ) {
    return null;
  }

  return osadminTenantId;
}

export function buildUpkeyHotelGuestLinkUrl(
  osadminTenantId: number,
  policyCode: string,
  osaccessServiceUrl?: string | null,
): string {
  const origin = (osaccessServiceUrl || DEFAULT_OSACCESS_PUBLIC_API_ORIGIN)
    .trim()
    .replace(/\/$/, '');
  return `${origin}/upkey/hotel/${encodeUpkeyGuestToken(osadminTenantId, policyCode)}`;
}

/** Public SPA `/reservation/:code`. Prefers the Upkey token so tenant works without a hotel subdomain. */
export function buildHotelGuestWebAppUrl(
  osaccessWebUrl: string | null | undefined,
  policyCode: string,
  osadminTenantId?: number | null,
): string | undefined {
  const origin = osaccessWebUrl?.trim().replace(/\/$/, '');
  const code = policyCode.trim();
  if (!origin || !code) {
    return undefined;
  }

  if (osadminTenantId !== null && osadminTenantId !== undefined) {
    try {
      return `${origin}/reservation/${encodeUpkeyGuestToken(osadminTenantId, code)}`;
    } catch {
      return `${origin}/reservation/${code}`;
    }
  }

  return `${origin}/reservation/${code}`;
}
