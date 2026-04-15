import { ClassTransformerUtils } from './class-transformer.utils';

// ── transformToStringArray ────────────────────────────────────────────────────

describe('ClassTransformerUtils.transformToStringArray', () => {
  it('splits a comma-separated string into an array', () => {
    expect(ClassTransformerUtils.transformToStringArray('a,b,c')).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('trims whitespace from each element', () => {
    expect(ClassTransformerUtils.transformToStringArray('a , b , c')).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('returns the same array when already an array', () => {
    expect(ClassTransformerUtils.transformToStringArray(['x', 'y'])).toEqual([
      'x',
      'y',
    ]);
  });

  it('returns empty array for null', () => {
    expect(ClassTransformerUtils.transformToStringArray(null)).toEqual([]);
  });

  it('returns empty array for undefined', () => {
    expect(ClassTransformerUtils.transformToStringArray(undefined)).toEqual([]);
  });

  it('returns empty array for empty string', () => {
    expect(ClassTransformerUtils.transformToStringArray('')).toEqual([]);
  });

  it('handles a single value (no comma)', () => {
    expect(ClassTransformerUtils.transformToStringArray('hello')).toEqual([
      'hello',
    ]);
  });
});

// ── transformToNumberArray ────────────────────────────────────────────────────

describe('ClassTransformerUtils.transformToNumberArray', () => {
  it('converts comma-separated string to number array', () => {
    expect(ClassTransformerUtils.transformToNumberArray('1,2,3')).toEqual([
      1, 2, 3,
    ]);
  });

  it('converts an array of strings to numbers', () => {
    expect(
      ClassTransformerUtils.transformToNumberArray(['1', '2', '3']),
    ).toEqual([1, 2, 3]);
  });

  it('converts an array of numbers', () => {
    expect(ClassTransformerUtils.transformToNumberArray([10, 20])).toEqual([
      10, 20,
    ]);
  });

  it('strips bracket notation from string', () => {
    expect(ClassTransformerUtils.transformToNumberArray('[1,2,3]')).toEqual([
      1, 2, 3,
    ]);
  });

  it('filters out NaN values', () => {
    expect(
      ClassTransformerUtils.transformToNumberArray(['1', 'abc', '3']),
    ).toEqual([1, 3]);
  });

  it('returns empty array for null', () => {
    expect(ClassTransformerUtils.transformToNumberArray(null)).toEqual([]);
  });

  it('returns empty array for undefined', () => {
    expect(ClassTransformerUtils.transformToNumberArray(undefined)).toEqual([]);
  });
});

// ── transformToNumber ─────────────────────────────────────────────────────────

describe('ClassTransformerUtils.transformToNumber', () => {
  it('converts a numeric string to a number', () => {
    expect(ClassTransformerUtils.transformToNumber('42')).toBe(42);
  });

  it('converts a number to itself', () => {
    expect(ClassTransformerUtils.transformToNumber(10)).toBe(10);
  });

  it('returns 0 for "0"', () => {
    expect(ClassTransformerUtils.transformToNumber('0')).toBe(0);
  });

  it('returns null for a non-numeric string', () => {
    expect(ClassTransformerUtils.transformToNumber('abc')).toBeNull();
  });

  it('returns 0 for null (Number(null) === 0)', () => {
    expect(ClassTransformerUtils.transformToNumber(null)).toBe(0);
  });

  it('returns null for undefined (Number(undefined) = NaN)', () => {
    expect(ClassTransformerUtils.transformToNumber(undefined)).toBeNull();
  });
});

// ── transformToBoolean ────────────────────────────────────────────────────────

describe('ClassTransformerUtils.transformToBoolean', () => {
  it('returns true for boolean true', () => {
    expect(ClassTransformerUtils.transformToBoolean(true)).toBe(true);
  });

  it('returns false for boolean false', () => {
    expect(ClassTransformerUtils.transformToBoolean(false)).toBe(false);
  });

  it('returns true for string "true"', () => {
    expect(ClassTransformerUtils.transformToBoolean('true')).toBe(true);
  });

  it('returns false for string "false"', () => {
    expect(ClassTransformerUtils.transformToBoolean('false')).toBe(false);
  });

  it('is case-insensitive ("True", "False")', () => {
    expect(ClassTransformerUtils.transformToBoolean('True')).toBe(true);
    expect(ClassTransformerUtils.transformToBoolean('False')).toBe(false);
  });

  it('returns true for string "1"', () => {
    expect(ClassTransformerUtils.transformToBoolean('1')).toBe(true);
  });

  it('returns false for string "0"', () => {
    expect(ClassTransformerUtils.transformToBoolean('0')).toBe(false);
  });

  it('returns true for number 1', () => {
    expect(ClassTransformerUtils.transformToBoolean(1)).toBe(true);
  });

  it('returns false for number 0', () => {
    expect(ClassTransformerUtils.transformToBoolean(0)).toBe(false);
  });

  it('returns null for unrecognised string', () => {
    expect(ClassTransformerUtils.transformToBoolean('yes')).toBeNull();
  });

  it('returns null for null', () => {
    expect(ClassTransformerUtils.transformToBoolean(null)).toBeNull();
  });

  it('returns null for undefined', () => {
    expect(ClassTransformerUtils.transformToBoolean(undefined)).toBeNull();
  });
});

// ── transformToDate ───────────────────────────────────────────────────────────

describe('ClassTransformerUtils.transformToDate', () => {
  it('parses a full ISO 8601 string', () => {
    const result = ClassTransformerUtils.transformToDate(
      '2024-03-15T12:00:00.000Z',
    );
    expect(result).toBeInstanceOf(Date);
    expect(result.getUTCFullYear()).toBe(2024);
    expect(result.getUTCMonth()).toBe(2); // 0-indexed
    expect(result.getUTCDate()).toBe(15);
  });

  it('parses a date-only string', () => {
    const result = ClassTransformerUtils.transformToDate('2024-06-01');
    expect(result).toBeInstanceOf(Date);
  });

  it('parses a millisecond timestamp (> 10_000_000_000)', () => {
    const ms = 1_700_000_000_000; // Nov 2023
    const result = ClassTransformerUtils.transformToDate(ms);
    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(ms);
  });

  it('parses a second timestamp (< 10_000_000_000) multiplying by 1000', () => {
    const sec = 1_700_000_000; // Nov 2023
    const result = ClassTransformerUtils.transformToDate(sec);
    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(sec * 1000);
  });

  it('parses a timestamp given as string', () => {
    const result = ClassTransformerUtils.transformToDate('1700000000');
    expect(result).toBeInstanceOf(Date);
    expect(result.getTime()).toBe(1_700_000_000 * 1000);
  });

  it('returns null for null', () => {
    expect(ClassTransformerUtils.transformToDate(null)).toBeNull();
  });

  it('returns null for undefined', () => {
    expect(ClassTransformerUtils.transformToDate(undefined)).toBeNull();
  });

  it('returns null for an invalid date string', () => {
    expect(ClassTransformerUtils.transformToDate('not-a-date')).toBeNull();
  });

  it('returns null for zero or negative timestamps', () => {
    expect(ClassTransformerUtils.transformToDate(0)).toBeNull();
    expect(ClassTransformerUtils.transformToDate(-100)).toBeNull();
  });
});

// ── convertEpochToISO ─────────────────────────────────────────────────────────

describe('ClassTransformerUtils.convertEpochToISO', () => {
  it('converts a millisecond epoch to ISO string', () => {
    const ms = 1_700_000_000_000;
    const result = ClassTransformerUtils.convertEpochToISO(ms);
    expect(result).toBe(new Date(ms).toISOString());
  });

  it('converts a second epoch to ISO string', () => {
    const sec = 1_700_000_000;
    const result = ClassTransformerUtils.convertEpochToISO(sec);
    expect(result).toBe(new Date(sec * 1000).toISOString());
  });

  it('returns null for null', () => {
    expect(ClassTransformerUtils.convertEpochToISO(null)).toBeNull();
  });

  it('returns null for undefined', () => {
    expect(ClassTransformerUtils.convertEpochToISO(undefined)).toBeNull();
  });

  it('returns null for zero', () => {
    expect(ClassTransformerUtils.convertEpochToISO(0)).toBeNull();
  });

  it('returns null for negative values', () => {
    expect(ClassTransformerUtils.convertEpochToISO(-1)).toBeNull();
  });

  it('accepts numeric string', () => {
    const sec = 1_700_000_000;
    const result = ClassTransformerUtils.convertEpochToISO(String(sec));
    expect(result).toBe(new Date(sec * 1000).toISOString());
  });
});
