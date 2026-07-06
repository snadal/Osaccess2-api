import { type Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';
import { type OmnilockGatewayListEntry } from 'src/modules/integrations/omnilock/shared/omnilock-fetch-all-gateways.util';

import {
  normalizeMacAddress,
  parseOmnilockGatewayId,
} from './gateway-omnilock-resolve.util';

export function coreGatewayMatchesOmnilockList(
  gateway: Gateway,
  omnilockGateways: OmnilockGatewayListEntry[],
): boolean {
  const gatewayMac = normalizeMacAddress(gateway.macAddress);
  const storedId = parseOmnilockGatewayId(gateway.externalId);

  return omnilockGateways.some(item => {
    const itemMac = normalizeMacAddress(item.gatewayMac);
    const itemId = parseOmnilockGatewayId(item.gatewayId);

    if (gatewayMac && itemMac && gatewayMac === itemMac) {
      return true;
    }

    if (
      storedId !== null &&
      storedId !== undefined &&
      itemId !== null &&
      itemId !== undefined &&
      storedId === itemId
    ) {
      return true;
    }

    return false;
  });
}
