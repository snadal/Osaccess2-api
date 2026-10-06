import { cardUidsMatch } from './card-uids-match.util';

describe('cardUidsMatch', () => {
  it('matches decimal and hex representations', () => {
    const decimal = '2370121712';
    const hex = BigInt(decimal).toString(16).toUpperCase();
    expect(cardUidsMatch(decimal, hex)).toBe(true);
  });

  it('returns false for different cards', () => {
    expect(cardUidsMatch('1111111111', '2222222222')).toBe(false);
  });

  it('matches a stored 7-byte UID with the 4-byte form locks report', () => {
    expect(cardUidsMatch('1144738493519206', '860382856')).toBe(true);
    expect(cardUidsMatch('1144738493519206', '33486688')).toBe(true);
  });
});
