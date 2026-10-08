import { buildCardUidLookupCandidates } from './card-uid-lookup-candidates.util';

describe('buildCardUidLookupCandidates', () => {
  it('includes decimal and hex forms for a decimal UID', () => {
    const candidates = buildCardUidLookupCandidates('3323628346');

    expect(candidates).toEqual(
      expect.arrayContaining(['3323628346', 'C61A8B3A', 'c61a8b3a']),
    );
  });

  it('includes decimal and hex forms for a hex UID', () => {
    const candidates = buildCardUidLookupCandidates('C61A8B3A');

    expect(candidates).toEqual(
      expect.arrayContaining(['C61A8B3A', 'c61a8b3a', '3323628346']),
    );
  });

  it('includes byte-reversed variants for 4-byte UIDs', () => {
    const candidates = buildCardUidLookupCandidates('C61A8B3A');

    expect(candidates).toEqual(
      expect.arrayContaining(['3A8B1AC6', '982194886']),
    );
  });

  it('includes the 4-byte reduction of a 7-byte decimal UID', () => {
    const candidates = buildCardUidLookupCandidates('1144738493519206');

    expect(candidates).toEqual(
      expect.arrayContaining([
        '33486688',
        '33486688'.toLowerCase(),
        '860382856',
      ]),
    );
  });
});
