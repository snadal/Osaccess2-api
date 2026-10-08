import {
  reduceStoredUidTo4Decimal,
  reduceUidTo4,
  reduceUidTo4Decimal,
} from './reduce-uid-to-4.util';

/**
 * Vector from OSAccess 1 Grabadores.spec.js (AF170):
 * 0x04112233445566 → decimal 1144738493519206 → reduceUidTo4 hex 33486688.
 */
const FULL_DECIMAL = '1144738493519206';
const FULL_HEX = '04112233445566';
const REDUCED_HEX = '33486688';
const REDUCED_DECIMAL = 860382856;

describe('reduceUidTo4', () => {
  it('reduces a 7-byte decimal UID to the OSAccess 1 4-byte form', () => {
    expect(reduceUidTo4(FULL_DECIMAL, 'decimal')).toBe(REDUCED_HEX);
    expect(reduceUidTo4Decimal(FULL_DECIMAL, 'decimal')).toBe(REDUCED_DECIMAL);
  });

  it('reduces the same 7-byte UID from hex', () => {
    expect(reduceUidTo4(FULL_HEX, 'hex')).toBe(REDUCED_HEX);
    expect(reduceUidTo4Decimal(FULL_HEX, 'hex')).toBe(REDUCED_DECIMAL);
  });

  it('leaves a 4-byte Classic UID unchanged', () => {
    expect(reduceUidTo4('3323628346', 'decimal')).toBe('C61A8B3A');
    expect(reduceUidTo4Decimal('3323628346', 'decimal')).toBe(3323628346);
    expect(reduceStoredUidTo4Decimal('1234567890')).toBe(1234567890);
  });

  it('pads a 5-byte UID on the left before adding, unlike CardOSAccess3 last-4', () => {
    expect(reduceUidTo4('AABBCCDDEE', 'hex')).toBe('BBCCDE98');
    expect(reduceUidTo4('AABBCCDDEE', 'hex')).not.toBe('BBCCDDEE');
  });

  it('rejects an empty or non-numeric UID', () => {
    expect(() => reduceStoredUidTo4Decimal('')).toThrow(
      /UID vacio|invalid UID/,
    );
    expect(() => reduceStoredUidTo4Decimal('not-a-uid')).toThrow(/invalid UID/);
  });
});
