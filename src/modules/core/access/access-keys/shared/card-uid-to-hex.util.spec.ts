import {
  cardUidToDecimalString,
  cardUidValueToHex,
} from './card-uid-to-hex.util';

describe('cardUidValueToHex', () => {
  it('converts decimal UID to uppercase hex', () => {
    expect(cardUidValueToHex('2370121712')).toBe(
      BigInt('2370121712').toString(16).toUpperCase(),
    );
  });

  it('normalizes hex UID input', () => {
    expect(cardUidValueToHex('8d:18-df f0')).toBe('8D18DFF0');
  });

  it('accepts already uppercase hex without separators', () => {
    expect(cardUidValueToHex('AABBCCDD')).toBe('AABBCCDD');
  });

  it('returns null for UPSM JSON payloads', () => {
    expect(
      cardUidValueToHex(
        JSON.stringify({
          useACR: '1',
          hotelInfo: 'abc',
          icKey: 'key',
          signature: 'sig',
          upkeySectors: 'sectors',
          upkeyList: [],
        }),
      ),
    ).toBeNull();
  });

  it('returns null for blank or invalid values', () => {
    expect(cardUidValueToHex('')).toBeNull();
    expect(cardUidValueToHex(null)).toBeNull();
    expect(cardUidValueToHex(undefined)).toBeNull();
    expect(cardUidValueToHex('not-a-uid')).toBeNull();
  });

  it('returns null for whitespace-only values', () => {
    expect(cardUidValueToHex('   ')).toBeNull();
  });
});

describe('cardUidToDecimalString', () => {
  it('converts hex UID to decimal string', () => {
    expect(cardUidToDecimalString('AABBCCDD')).toBe(
      BigInt('0xAABBCCDD').toString(),
    );
  });
});
