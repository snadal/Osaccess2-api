import { accessDateRangesOverlap } from './access-date-ranges-overlap.util';

describe('accessDateRangesOverlap', () => {
  const newFrom = new Date('2026-07-15T00:00:00.000Z');
  const newTo = new Date('2026-07-18T00:00:00.000Z');

  it('returns true when previous validity ends inside the new window', () => {
    expect(
      accessDateRangesOverlap(
        new Date('2026-07-10T00:00:00.000Z'),
        new Date('2026-07-16T00:00:00.000Z'),
        newFrom,
        newTo,
      ),
    ).toBe(true);
  });

  it('returns true when previous validity extends beyond the new window', () => {
    expect(
      accessDateRangesOverlap(
        new Date('2026-07-16T00:00:00.000Z'),
        new Date('2026-07-20T00:00:00.000Z'),
        newFrom,
        newTo,
      ),
    ).toBe(true);
  });

  it('returns false when previous validity ends before the new window starts', () => {
    expect(
      accessDateRangesOverlap(
        new Date('2026-07-10T00:00:00.000Z'),
        new Date('2026-07-14T23:59:59.999Z'),
        newFrom,
        newTo,
      ),
    ).toBe(false);
  });
});
