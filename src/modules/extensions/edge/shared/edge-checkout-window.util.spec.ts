import {
  addCalendarDays,
  edgeCheckoutWindow,
  EdgeCheckoutWindowError,
} from './edge-checkout-window.util';

describe('edgeCheckoutWindow', () => {
  it('uses 00:00 the day before through 12:00 checkout in Europe/Madrid summer', () => {
    const window = edgeCheckoutWindow('2026-10-20', 'Europe/Madrid');

    expect(window.validFrom.toISOString()).toBe('2026-10-18T22:00:00.000Z');
    expect(window.validTo.toISOString()).toBe('2026-10-20T10:00:00.000Z');
  });

  it('uses CET in winter', () => {
    const window = edgeCheckoutWindow('2026-01-15', 'Europe/Madrid');

    expect(window.validFrom.toISOString()).toBe('2026-01-13T23:00:00.000Z');
    expect(window.validTo.toISOString()).toBe('2026-01-15T11:00:00.000Z');
  });

  it('keeps UTC wall time when the tenant zone is UTC', () => {
    const window = edgeCheckoutWindow('2026-10-20', 'UTC');

    expect(window.validFrom.toISOString()).toBe('2026-10-19T00:00:00.000Z');
    expect(window.validTo.toISOString()).toBe('2026-10-20T12:00:00.000Z');
  });

  it('rejects a calendar date that does not exist', () => {
    expect(() => addCalendarDays('2026-02-31', 0)).toThrow(
      EdgeCheckoutWindowError,
    );
  });
});
