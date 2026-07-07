import {
  bestRssiFromCoverage,
  hasCoverageSignal,
  lastSignalAtFromCoverage,
  parseRawGatewayCoverage,
  parseRawLockCoverage,
} from './omnilock-coverage.util';

describe('omnilock-coverage.util', () => {
  it('parseRawLockCoverage reads array or list wrapper', () => {
    expect(parseRawLockCoverage([{ lockId: 1, rssi: -50 }])).toEqual([
      { lockId: 1, rssi: -50 },
    ]);
    expect(parseRawLockCoverage({ list: [{ lockId: 2, rssi: -60 }] })).toEqual([
      { lockId: 2, rssi: -60 },
    ]);
  });

  it('parseRawLockCoverage returns empty array for nullish or invalid input', () => {
    expect(parseRawLockCoverage(null)).toEqual([]);
    expect(parseRawLockCoverage(undefined)).toEqual([]);
    expect(parseRawLockCoverage({})).toEqual([]);
    expect(parseRawLockCoverage({ list: 'invalid' })).toEqual([]);
  });

  it('parseRawGatewayCoverage reads array or list wrapper', () => {
    expect(parseRawGatewayCoverage([{ gatewayId: 1, rssi: -40 }])).toEqual([
      { gatewayId: 1, rssi: -40 },
    ]);
    expect(
      parseRawGatewayCoverage({ list: [{ gatewayId: 2, rssi: -30 }] }),
    ).toEqual([{ gatewayId: 2, rssi: -30 }]);
  });

  it('parseRawGatewayCoverage returns empty array for nullish or invalid input', () => {
    expect(parseRawGatewayCoverage(null)).toEqual([]);
    expect(parseRawGatewayCoverage(undefined)).toEqual([]);
    expect(parseRawGatewayCoverage({})).toEqual([]);
  });

  it('bestRssiFromCoverage returns max rssi', () => {
    expect(bestRssiFromCoverage([{ rssi: -70 }, { rssi: -55 }, {}])).toBe(-55);
    expect(bestRssiFromCoverage([])).toBeNull();
  });

  it('hasCoverageSignal is true when any rssi is present', () => {
    expect(hasCoverageSignal([{ rssi: -60 }])).toBe(true);
    expect(hasCoverageSignal([{}])).toBe(false);
    expect(hasCoverageSignal([])).toBe(false);
  });

  it('lastSignalAtFromCoverage returns fallback when rssi is present', () => {
    const fallback = new Date('2024-01-01T00:00:00.000Z');
    expect(lastSignalAtFromCoverage([{ rssi: -60 }], fallback)).toBe(fallback);
  });

  it('lastSignalAtFromCoverage returns current date when fallback is missing', () => {
    const before = Date.now();
    const result = lastSignalAtFromCoverage([{ rssi: -60 }], null);
    const after = Date.now();

    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBeGreaterThanOrEqual(before);
    expect(result.getTime()).toBeLessThanOrEqual(after);
  });

  it('lastSignalAtFromCoverage returns null when no rssi is present', () => {
    expect(lastSignalAtFromCoverage([], new Date())).toBeNull();
    expect(lastSignalAtFromCoverage([{}], new Date())).toBeNull();
  });
});
