import { formatCodeWithZeros } from './format-code-with-zeros.lib';

describe('formatCodeWithZeros', () => {
  // ── happy path ──────────────────────────────────────────────────────────

  it('pads a single-digit number to the requested width', () => {
    expect(formatCodeWithZeros(5, 7)).toBe('00007');
  });

  it('pads a multi-digit number that is shorter than digits', () => {
    expect(formatCodeWithZeros(5, 101)).toBe('00101');
    expect(formatCodeWithZeros(3, 42)).toBe('042');
    expect(formatCodeWithZeros(2, 7)).toBe('07');
  });

  it('returns the number as-is when its length equals digits', () => {
    expect(formatCodeWithZeros(3, 123)).toBe('123');
  });

  it('returns the number as-is when it exceeds digits', () => {
    // padStart does not truncate — longer codes pass through
    expect(formatCodeWithZeros(2, 12345)).toBe('12345');
  });

  it('handles zero correctly', () => {
    expect(formatCodeWithZeros(4, 0)).toBe('0000');
    expect(formatCodeWithZeros(1, 0)).toBe('0');
  });

  it('handles digits = 1', () => {
    expect(formatCodeWithZeros(1, 9)).toBe('9');
  });

  // ── error cases ──────────────────────────────────────────────────────────

  it('throws when digits is 0', () => {
    expect(() => formatCodeWithZeros(0, 5)).toThrow(
      'The number of digits must be greater than 0',
    );
  });

  it('throws when digits is negative', () => {
    expect(() => formatCodeWithZeros(-1, 5)).toThrow(
      'The number of digits must be greater than 0',
    );
  });

  it('throws when code is negative', () => {
    expect(() => formatCodeWithZeros(5, -1)).toThrow(
      'The code cannot be negative',
    );
  });
});
