import { type Gateway } from 'src/modules/core/facilities/devices/gateways/entities/gateway.entity';

import {
  normalizeMacAddress,
  parseOmnilockGatewayId,
  resolveOmnilockGatewayId,
} from './gateway-omnilock-resolve.util';

function makeGateway(overrides: Partial<Gateway>): Gateway {
  return overrides as unknown as Gateway;
}

describe('gateway-omnilock-resolve.util', () => {
  describe('normalizeMacAddress', () => {
    it('strips separators and uppercases', () => {
      expect(normalizeMacAddress('aa:bb:cc:dd:ee:ff')).toBe('AABBCCDDEEFF');
      expect(normalizeMacAddress('AA-BB-CC-DD-EE-FF')).toBe('AABBCCDDEEFF');
    });

    it('returns null for empty values', () => {
      expect(normalizeMacAddress(null)).toBeNull();
      expect(normalizeMacAddress(undefined)).toBeNull();
      expect(normalizeMacAddress('   ')).toBeNull();
    });
  });

  describe('parseOmnilockGatewayId', () => {
    it('parses numeric strings and numbers', () => {
      expect(parseOmnilockGatewayId(42)).toBe(42);
      expect(parseOmnilockGatewayId('780762')).toBe(780762);
    });

    it('returns null for invalid values', () => {
      expect(parseOmnilockGatewayId(null)).toBeNull();
      expect(parseOmnilockGatewayId(undefined)).toBeNull();
      expect(parseOmnilockGatewayId('not-a-number')).toBeNull();
    });
  });

  describe('resolveOmnilockGatewayId', () => {
    const omnilockGateways = [
      {
        gatewayId: 99,
        gatewayMac: 'AA-BB-CC-DD-EE-FF',
        gatewayName: 'Lobby GW',
      },
      { gatewayId: 780762, gatewayName: 'PARKING GW' },
    ];

    it('prefers MAC match over stored externalId', () => {
      const gateway = makeGateway({
        macAddress: 'aa:bb:cc:dd:ee:ff',
        externalId: 780762,
      });

      expect(resolveOmnilockGatewayId(gateway, omnilockGateways)).toEqual({
        omnilockGatewayId: 99,
        matchedBy: 'macAddress',
      });
    });

    it('falls back to externalId when MAC is missing', () => {
      const gateway = makeGateway({ externalId: 780762 });

      expect(resolveOmnilockGatewayId(gateway, omnilockGateways)).toEqual({
        omnilockGatewayId: 780762,
        matchedBy: 'externalId',
      });
    });

    it('matches by unique gateway name when MAC and externalId fail', () => {
      const gateway = makeGateway({ name: 'lobby gw' });

      expect(resolveOmnilockGatewayId(gateway, omnilockGateways)).toEqual({
        omnilockGatewayId: 99,
        matchedBy: 'gatewayName',
      });
    });

    it('returns null when no Omnilock gateway matches', () => {
      const gateway = makeGateway({
        macAddress: '00:00:00:00:00:01',
        externalId: 1,
        name: 'Unknown',
      });

      expect(resolveOmnilockGatewayId(gateway, omnilockGateways)).toBeNull();
    });

    it('does not match by name when multiple gateways share the label', () => {
      const gateway = makeGateway({ name: 'shared name' });

      expect(
        resolveOmnilockGatewayId(gateway, [
          { gatewayId: 1, gatewayName: 'SHARED NAME' },
          { gatewayId: 2, gatewayName: 'shared name' },
        ]),
      ).toBeNull();
    });
  });
});
