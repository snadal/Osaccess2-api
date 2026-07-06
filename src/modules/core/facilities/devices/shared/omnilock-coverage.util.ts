/** Raw Omnilock `gateway/listByLock` row. */
export interface OmnilockGatewayByLockItem {
  gatewayId?: number | string;
  gatewayMac?: string;
  gatewayName?: string;
  rssi?: number;
  isOnline?: boolean;
}

/** Raw Omnilock `gateway/locks` row. */
export interface OmnilockGatewayLockItem {
  lockId?: number;
  lockAlias?: string;
  rssi?: number;
  lockMac?: string;
  lockName?: string;
}

export function parseRawGatewayCoverage(
  raw: unknown,
): OmnilockGatewayByLockItem[] {
  if (!raw) {
    return [];
  }
  if (Array.isArray(raw)) {
    return raw as OmnilockGatewayByLockItem[];
  }
  if (
    typeof raw === 'object' &&
    raw !== null &&
    Array.isArray((raw as { list?: unknown }).list)
  ) {
    return (raw as { list: OmnilockGatewayByLockItem[] }).list;
  }
  return [];
}

export function parseRawLockCoverage(raw: unknown): OmnilockGatewayLockItem[] {
  if (!raw) {
    return [];
  }
  if (Array.isArray(raw)) {
    return raw as OmnilockGatewayLockItem[];
  }
  if (
    typeof raw === 'object' &&
    raw !== null &&
    Array.isArray((raw as { list?: unknown }).list)
  ) {
    return (raw as { list: OmnilockGatewayLockItem[] }).list;
  }
  return [];
}

export function bestRssiFromCoverage(
  items: Array<{ rssi?: number }>,
): number | null {
  const rssis = items
    .map(item => item.rssi)
    .filter((rssi): rssi is number => rssi !== undefined);
  return rssis.length > 0 ? Math.max(...rssis) : null;
}

/** True when Omnilock coverage reports at least one gateway with RSSI (lock in range). */
export function hasCoverageSignal(items: Array<{ rssi?: number }>): boolean {
  return (
    bestRssiFromCoverage(items) !== null &&
    bestRssiFromCoverage(items) !== undefined
  );
}

export function lastSignalAtFromCoverage(
  items: Array<{ rssi?: number }>,
  fallback: Date | null | undefined,
): Date | null {
  return bestRssiFromCoverage(items) !== null &&
    bestRssiFromCoverage(items) !== undefined
    ? (fallback ?? new Date())
    : null;
}
