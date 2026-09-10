import {
  CONFIRMATION_TIME_MS_MAX,
  resolveConfirmationTimeMs,
} from './resolve-confirmation-time-ms.util';

describe('resolveConfirmationTimeMs', () => {
  const nowMs = 1_800_000_000_000;

  it('returns elapsed milliseconds from Accept to persist', () => {
    expect(resolveConfirmationTimeMs(nowMs - 1420, nowMs)).toBe(1420);
  });

  it('returns null when acceptStartedAt is missing or invalid', () => {
    expect(resolveConfirmationTimeMs(undefined, nowMs)).toBeNull();
    expect(resolveConfirmationTimeMs(null, nowMs)).toBeNull();
    expect(resolveConfirmationTimeMs(Number.NaN, nowMs)).toBeNull();
    expect(resolveConfirmationTimeMs(0, nowMs)).toBeNull();
  });

  it('returns null when elapsed is out of bounds', () => {
    expect(resolveConfirmationTimeMs(nowMs, nowMs)).toBeNull();
    expect(
      resolveConfirmationTimeMs(nowMs - (CONFIRMATION_TIME_MS_MAX + 1), nowMs),
    ).toBeNull();
  });
});
