import { BadRequestException } from '@nestjs/common';

import { ValidationUtils } from './validation.util';

// ── isFieldMissing ─────────────────────────────────────────────────────────────

describe('ValidationUtils.isFieldMissing', () => {
  // booleans: only undefined is missing
  it('returns false for boolean true', () => {
    expect(ValidationUtils.isFieldMissing(true)).toBe(false);
  });

  it('returns false for boolean false', () => {
    expect(ValidationUtils.isFieldMissing(false)).toBe(false);
  });

  // strings
  it('returns false for a non-empty string', () => {
    expect(ValidationUtils.isFieldMissing('hello')).toBe(false);
  });

  it('returns true for an empty string', () => {
    expect(ValidationUtils.isFieldMissing('')).toBe(true);
  });

  // numbers
  it('returns false for a positive number', () => {
    expect(ValidationUtils.isFieldMissing(1)).toBe(false);
  });

  it('returns false for zero (0 is a valid number)', () => {
    expect(ValidationUtils.isFieldMissing(0)).toBe(false);
  });

  // null / undefined
  it('returns true for null', () => {
    expect(ValidationUtils.isFieldMissing(null)).toBe(true);
  });

  it('returns true for undefined', () => {
    expect(ValidationUtils.isFieldMissing(undefined)).toBe(true);
  });

  // Date
  it('returns false for a valid Date object', () => {
    expect(ValidationUtils.isFieldMissing(new Date())).toBe(false);
  });
});

// ── validateNonEmptyArray ──────────────────────────────────────────────────────

describe('ValidationUtils.validateNonEmptyArray', () => {
  it('does not throw for a non-empty array', () => {
    expect(() =>
      ValidationUtils.validateNonEmptyArray([1, 2, 3]),
    ).not.toThrow();
  });

  it('throws BadRequestException for an empty array', () => {
    expect(() => ValidationUtils.validateNonEmptyArray([])).toThrow(
      BadRequestException,
    );
  });

  it('includes the array name in the error message', () => {
    expect(() => ValidationUtils.validateNonEmptyArray([], 'items')).toThrow(
      'items',
    );
  });

  it('throws BadRequestException for null (falsy)', () => {
    expect(() => ValidationUtils.validateNonEmptyArray(null as any)).toThrow(
      BadRequestException,
    );
  });
});

// ── validateNonEmptyString ────────────────────────────────────────────────────

describe('ValidationUtils.validateNonEmptyString', () => {
  it('does not throw for a valid string', () => {
    expect(() => ValidationUtils.validateNonEmptyString('hello')).not.toThrow();
  });

  it('throws BadRequestException for an empty string', () => {
    expect(() => ValidationUtils.validateNonEmptyString('')).toThrow(
      BadRequestException,
    );
  });

  it('throws BadRequestException for a whitespace-only string', () => {
    expect(() => ValidationUtils.validateNonEmptyString('   ')).toThrow(
      BadRequestException,
    );
  });

  it('includes the field name in the error message', () => {
    expect(() => ValidationUtils.validateNonEmptyString('', 'email')).toThrow(
      'email',
    );
  });
});

// ── validateRequiredFieldsArray ───────────────────────────────────────────────

describe('ValidationUtils.validateRequiredFieldsArray', () => {
  it('does not throw when all fields are present', () => {
    expect(() =>
      ValidationUtils.validateRequiredFieldsArray([
        { name: 'name', value: 'Hotel ABC' },
        { name: 'isActive', value: true },
        { name: 'needLocks', value: false },
        { name: 'count', value: 0 },
      ]),
    ).not.toThrow();
  });

  it('throws BadRequestException listing all missing field names', () => {
    expect(() =>
      ValidationUtils.validateRequiredFieldsArray([
        { name: 'name', value: 'Hotel ABC' },
        { name: 'email', value: null },
        { name: 'isActive', value: true },
        { name: 'needGateways', value: undefined },
      ]),
    ).toThrow('email');
  });

  it('includes all missing fields in the error message', () => {
    try {
      ValidationUtils.validateRequiredFieldsArray([
        { name: 'email', value: null },
        { name: 'phone', value: '' },
      ]);
      fail('Expected exception');
    } catch (err) {
      expect(err).toBeInstanceOf(BadRequestException);
      expect(err.message).toContain('email');
      expect(err.message).toContain('phone');
    }
  });
});

// ── getMissingFields ──────────────────────────────────────────────────────────

describe('ValidationUtils.getMissingFields', () => {
  it('returns empty array when no fields are missing', () => {
    const result = ValidationUtils.getMissingFields([
      { name: 'name', value: 'test' },
      { name: 'isActive', value: true },
    ]);
    expect(result).toEqual([]);
  });

  it('returns names of missing fields', () => {
    const result = ValidationUtils.getMissingFields([
      { name: 'name', value: 'test' },
      { name: 'email', value: null },
      { name: 'phone', value: undefined },
    ]);
    expect(result).toEqual(['email', 'phone']);
  });
});

// ── validateRequiredFieldsArrays ──────────────────────────────────────────────

describe('ValidationUtils.validateRequiredFieldsArrays', () => {
  it('does not throw when all values are present', () => {
    expect(() =>
      ValidationUtils.validateRequiredFieldsArrays(
        ['name', 'id'],
        ['test', 42],
      ),
    ).not.toThrow();
  });

  it('throws when lengths differ', () => {
    expect(() =>
      ValidationUtils.validateRequiredFieldsArrays(['name'], ['test', 'extra']),
    ).toThrow(BadRequestException);
  });

  it('throws when fieldNames is null', () => {
    expect(() =>
      ValidationUtils.validateRequiredFieldsArrays(null as any, ['test']),
    ).toThrow(BadRequestException);
  });

  it('throws listing missing field names', () => {
    expect(() =>
      ValidationUtils.validateRequiredFieldsArrays(
        ['name', 'email'],
        ['Alice', null],
      ),
    ).toThrow('email');
  });
});

// ── validateRequiredFields (object overload) ──────────────────────────────────

describe('ValidationUtils.validateRequiredFields', () => {
  it('does not throw when all object fields are present', () => {
    expect(() =>
      ValidationUtils.validateRequiredFields({ id: 1, name: 'Alice' }),
    ).not.toThrow();
  });

  it('throws BadRequestException for missing fields', () => {
    expect(() =>
      ValidationUtils.validateRequiredFields({
        id: 1,
        name: null,
        email: undefined,
      }),
    ).toThrow(BadRequestException);
  });

  it('includes the missing field name in the error message', () => {
    expect(() =>
      ValidationUtils.validateRequiredFields({ userId: null }),
    ).toThrow('userId');
  });

  it('throws BadRequestException when obj is null', () => {
    expect(() => ValidationUtils.validateRequiredFields(null as any)).toThrow(
      BadRequestException,
    );
  });

  it('treats boolean false as a valid value (not missing)', () => {
    expect(() =>
      ValidationUtils.validateRequiredFields({ isActive: false }),
    ).not.toThrow();
  });

  it('treats numeric 0 as a valid value (not missing)', () => {
    expect(() =>
      ValidationUtils.validateRequiredFields({ count: 0 }),
    ).not.toThrow();
  });
});

// ── getMissingFieldsFromObject ────────────────────────────────────────────────

describe('ValidationUtils.getMissingFieldsFromObject', () => {
  it('returns empty array when all fields are present', () => {
    expect(
      ValidationUtils.getMissingFieldsFromObject({ id: 1, name: 'test' }),
    ).toEqual([]);
  });

  it('returns names of null/undefined fields', () => {
    const result = ValidationUtils.getMissingFieldsFromObject({
      id: 1,
      email: null,
      phone: undefined,
    });
    expect(result).toEqual(['email', 'phone']);
  });

  it('returns empty array for null input', () => {
    expect(ValidationUtils.getMissingFieldsFromObject(null as any)).toEqual([]);
  });
});

// ── validateDateRange ─────────────────────────────────────────────────────────

describe('ValidationUtils.validateDateRange', () => {
  it('does not throw when validFrom is before validTo', () => {
    expect(() =>
      ValidationUtils.validateDateRange('2024-01-01', '2024-01-02'),
    ).not.toThrow();
  });

  it('throws BadRequestException when validFrom equals validTo', () => {
    expect(() =>
      ValidationUtils.validateDateRange('2024-01-01', '2024-01-01'),
    ).toThrow(BadRequestException);
  });

  it('throws BadRequestException when validFrom is after validTo', () => {
    expect(() =>
      ValidationUtils.validateDateRange('2024-06-01', '2024-01-01'),
    ).toThrow(BadRequestException);
  });

  it('does not throw when validFrom is undefined', () => {
    expect(() =>
      ValidationUtils.validateDateRange(undefined, '2024-01-01'),
    ).not.toThrow();
  });

  it('does not throw when validTo is undefined', () => {
    expect(() =>
      ValidationUtils.validateDateRange('2024-01-01', undefined),
    ).not.toThrow();
  });

  it('does not throw when both are undefined', () => {
    expect(() =>
      ValidationUtils.validateDateRange(undefined, undefined),
    ).not.toThrow();
  });

  it('uses custom field names in the error message', () => {
    expect(() =>
      ValidationUtils.validateDateRange('2024-06-01', '2024-01-01', {
        validFrom: 'checkIn',
        validTo: 'checkOut',
      }),
    ).toThrow('checkIn');
  });

  it('accepts Date objects', () => {
    expect(() =>
      ValidationUtils.validateDateRange(
        new Date('2024-01-01'),
        new Date('2024-01-02'),
      ),
    ).not.toThrow();
  });
});
