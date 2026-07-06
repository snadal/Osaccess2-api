import { type Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';

export interface OmnilockGatewayListItem {
  gatewayId?: number | string;
  gatewayMac?: string;
  gatewayName?: string;
  isOnline?: boolean;
}

export function normalizeMacAddress(
  mac: string | null | undefined,
): string | null {
  if (!mac?.trim()) {
    return null;
  }

  return mac
    .trim()
    .replace(/[^a-fA-F0-9]/g, '')
    .toUpperCase();
}

function normalizeGatewayLabel(
  value: string | null | undefined,
): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed.toUpperCase() : null;
}

export function parseOmnilockGatewayId(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  const parsed = Number(String(value));
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Prefer live Omnilock gateway/list over stale core.externalId.
 */
export function resolveOmnilockGatewayId(
  gateway: Gateway,
  omnilockGateways: OmnilockGatewayListItem[],
): { omnilockGatewayId: number; matchedBy: string } | null {
  const gatewayMac = normalizeMacAddress(gateway.macAddress);
  if (gatewayMac) {
    const byMac = omnilockGateways.find(
      item => normalizeMacAddress(item.gatewayMac) === gatewayMac,
    );
    const id = parseOmnilockGatewayId(byMac?.gatewayId);
    if (id !== null && id !== undefined) {
      return { omnilockGatewayId: id, matchedBy: 'macAddress' };
    }
  }

  const storedId = parseOmnilockGatewayId(gateway.externalId);
  if (storedId !== null && storedId !== undefined) {
    const byStoredId = omnilockGateways.find(
      item => parseOmnilockGatewayId(item.gatewayId) === storedId,
    );
    if (byStoredId) {
      return { omnilockGatewayId: storedId, matchedBy: 'externalId' };
    }
  }

  const label = normalizeGatewayLabel(gateway.name ?? gateway.alias);
  if (label) {
    const nameMatches = omnilockGateways.filter(
      item => normalizeGatewayLabel(item.gatewayName) === label,
    );
    if (nameMatches.length === 1) {
      const id = parseOmnilockGatewayId(nameMatches[0].gatewayId);
      if (id !== null && id !== undefined) {
        return { omnilockGatewayId: id, matchedBy: 'gatewayName' };
      }
    }
  }

  return null;
}
