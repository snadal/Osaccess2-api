import {
  bestRssiFromCoverage,
  hasCoverageSignal,
  parseRawGatewayCoverage,
  parseRawLockCoverage,
} from './omnilock-coverage.util';

describe('omnilock-coverage.util', () => {
  it('parseRawLockCoverage reads array or list wrapper', () => {
    expect(parseRawLockCoverage([{ lockId: 1, rssi: -50 }])).toEqual([
      { lockId: 1, rssi: -50 },
    ]);
    expect(
      parseRawLockCoverage({ list: [{ lockId: 2, rssi: -60 }] }),
    ).toEqual([{ lockId: 2, rssi: -60 }]);
  });

  it('parseRawGatewayCoverage reads array or list wrapper', () => {
    expect(parseRawGatewayCoverage([{ gatewayId: 1, rssi: -40 }])).toEqual([
      { gatewayId: 1, rssi: -40 },
    ]);
  });

  it('bestRssiFromCoverage returns max rssi', () => {
    expect(
      bestRssiFromCoverage([{ rssi: -70 }, { rssi: -55 }, {}]),
    ).toBe(-55);
    expect(bestRssiFromCoverage([])).toBeNull();
  });

  it('hasCoverageSignal is true when any rssi is present', () => {
    expect(hasCoverageSignal([{ rssi: -60 }])).toBe(true);
    expect(hasCoverageSignal([{ gatewayId: 1 }])).toBe(false);
  });
});
