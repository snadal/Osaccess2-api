import { type Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';

import { coreGatewayMatchesOmnilockList } from './gateway-omnilock-match.util';

describe('coreGatewayMatchesOmnilockList', () => {
  it('matches by normalized MAC', () => {
    const gateway = { macAddress: 'aa:bb:cc:dd:ee:ff' } as Gateway;
    expect(
      coreGatewayMatchesOmnilockList(gateway, [
        { gatewayMac: 'AA-BB-CC-DD-EE-FF', gatewayId: 99 },
      ]),
    ).toBe(true);
  });

  it('matches by externalId', () => {
    const gateway = { externalId: '780762' } as Gateway;
    expect(
      coreGatewayMatchesOmnilockList(gateway, [{ gatewayId: 780762 }]),
    ).toBe(true);
  });

  it('returns false when not in Omnilock list', () => {
    const gateway = {
      macAddress: '11:22:33:44:55:66',
      externalId: '1',
    } as Gateway;
    expect(
      coreGatewayMatchesOmnilockList(gateway, [
        { gatewayMac: 'AA:BB:CC:DD:EE:FF', gatewayId: 2 },
      ]),
    ).toBe(false);
  });
});
