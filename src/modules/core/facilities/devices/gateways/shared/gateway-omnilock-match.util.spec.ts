import { type Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';

import { coreGatewayMatchesOmnilockList } from './gateway-omnilock-match.util';

function makeGateway(overrides: Partial<Gateway>): Gateway {
  return overrides as unknown as Gateway;
}

describe('coreGatewayMatchesOmnilockList', () => {
  it('matches by normalized MAC', () => {
    const gateway = makeGateway({ macAddress: 'aa:bb:cc:dd:ee:ff' });
    expect(
      coreGatewayMatchesOmnilockList(gateway, [
        { gatewayMac: 'AA-BB-CC-DD-EE-FF', gatewayId: 99 },
      ]),
    ).toBe(true);
  });

  it('matches by externalId', () => {
    const gateway = makeGateway({ externalId: 780762 });
    expect(
      coreGatewayMatchesOmnilockList(gateway, [{ gatewayId: 780762 }]),
    ).toBe(true);
  });

  it('returns false when not in Omnilock list', () => {
    const gateway = makeGateway({
      macAddress: '11:22:33:44:55:66',
      externalId: 1,
    });
    expect(
      coreGatewayMatchesOmnilockList(gateway, [
        { gatewayMac: 'AA:BB:CC:DD:EE:FF', gatewayId: 2 },
      ]),
    ).toBe(false);
  });

  it('returns false when Omnilock list is empty', () => {
    const gateway = makeGateway({ externalId: 1 });
    expect(coreGatewayMatchesOmnilockList(gateway, [])).toBe(false);
  });

  it('returns false when gateway has no MAC nor externalId', () => {
    const gateway = makeGateway({});
    expect(coreGatewayMatchesOmnilockList(gateway, [{ gatewayId: 1 }])).toBe(
      false,
    );
  });
});
