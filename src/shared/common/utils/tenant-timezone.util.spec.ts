import {
  formatDateInTenantTimeZone,
  formatReservationDateForEmail,
  resolveLangEnumToLocale,
  toExternalServiceEpochMs,
  toExternalServiceValidityEpochs,
  toTtLockOfflinePasscodeValidityEpochs,
  toUtcEpochMs,
  toUtcValidityEpochStrings,
  utcInstantToTenantLocalEpochMs,
} from './tenant-timezone.util';

describe('tenant-timezone.util', () => {
  describe('utcInstantToTenantLocalEpochMs', () => {
    it('returns the same epoch for UTC timezone', () => {
      const date = new Date('2025-03-20T13:00:00.000Z');
      expect(utcInstantToTenantLocalEpochMs(date, 'UTC')).toBe(date.getTime());
    });

    it('returns the same epoch when timezone is omitted', () => {
      const date = new Date('2025-03-20T13:00:00.000Z');
      expect(utcInstantToTenantLocalEpochMs(date, null)).toBe(date.getTime());
    });

    it('converts UTC instant to Madrid wall-clock epoch (winter UTC+1)', () => {
      const date = new Date('2025-03-20T13:00:00.000Z');
      const localEpoch = utcInstantToTenantLocalEpochMs(
        date,
        'Europe/Madrid',
      );

      expect(localEpoch).toBe(Date.UTC(2025, 2, 20, 14, 0, 0));
      expect(localEpoch - date.getTime()).toBe(3_600_000);
    });

    it('converts UTC instant to Madrid wall-clock epoch (summer UTC+2)', () => {
      const date = new Date('2025-07-20T12:00:00.000Z');
      const localEpoch = utcInstantToTenantLocalEpochMs(
        date,
        'Europe/Madrid',
      );

      expect(localEpoch).toBe(Date.UTC(2025, 6, 20, 14, 0, 0));
      expect(localEpoch - date.getTime()).toBe(7_200_000);
    });
  });

  describe('toExternalServiceEpochMs', () => {
    it('returns null for invalid dates', () => {
      expect(toExternalServiceEpochMs(null, 'Europe/Madrid')).toBeNull();
      expect(toExternalServiceEpochMs(undefined, 'Europe/Madrid')).toBeNull();
      expect(
        toExternalServiceEpochMs(new Date('invalid'), 'Europe/Madrid'),
      ).toBeNull();
    });
  });

  describe('toExternalServiceValidityEpochs', () => {
    it('returns local epoch pair for a valid range', () => {
      const validFrom = new Date('2025-03-20T13:00:00.000Z');
      const validTo = new Date('2025-03-22T13:00:00.000Z');
      const result = toExternalServiceValidityEpochs(
        validFrom,
        validTo,
        'Europe/Madrid',
      );

      expect(result).toEqual({
        startDate: Date.UTC(2025, 2, 20, 14, 0, 0),
        endDate: Date.UTC(2025, 2, 22, 14, 0, 0),
      });
    });

    it('returns null when either bound is invalid', () => {
      expect(
        toExternalServiceValidityEpochs(null, new Date(), 'Europe/Madrid'),
      ).toBeNull();
    });
  });

  describe('toTtLockOfflinePasscodeValidityEpochs', () => {
    it('returns raw UTC epoch ms from stored instants', () => {
      const validFrom = new Date('2025-07-10T13:30:00.000Z');
      const validTo = new Date('2025-07-12T10:00:00.000Z');
      const result = toTtLockOfflinePasscodeValidityEpochs(validFrom, validTo);

      expect(result).toEqual({
        startDate: validFrom.getTime(),
        endDate: validTo.getTime(),
      });

      const begin = new Date(result!.startDate);
      expect(begin.getUTCHours()).toBe(13);
      expect(begin.getUTCMinutes()).toBe(30);
    });
  });

  describe('toExternalServiceValidityEpochs for TT Lock offline', () => {
    it('encodes tenant wall-clock as UTC components for CardUPSM/Omnilock', () => {
      const validFrom = new Date('2025-07-10T13:30:00.000Z');
      const validTo = new Date('2025-07-12T10:00:00.000Z');
      const result = toExternalServiceValidityEpochs(
        validFrom,
        validTo,
        'Europe/Madrid',
      );

      expect(result).toEqual({
        startDate: Date.UTC(2025, 6, 10, 15, 30, 0),
        endDate: Date.UTC(2025, 6, 12, 12, 0, 0),
      });

      const begin = new Date(result!.startDate);
      expect(begin.getUTCHours()).toBe(15);
      expect(begin.getUTCDate()).toBe(10);
    });
  });

  describe('toUtcValidityEpochStrings', () => {
    it('returns UTC epoch strings for queue payloads', () => {
      const validFrom = new Date('2025-01-01T00:00:00.000Z');
      const validTo = new Date('2026-01-01T00:00:00.000Z');

      expect(toUtcValidityEpochStrings(validFrom, validTo)).toEqual({
        startDate: validFrom.getTime().toString(),
        endDate: validTo.getTime().toString(),
      });
    });
  });

  describe('toUtcEpochMs', () => {
    it('returns null for invalid input', () => {
      expect(toUtcEpochMs(undefined)).toBeNull();
    });
  });

  describe('formatDateInTenantTimeZone', () => {
    it('formats datetime in tenant timezone with locale', () => {
      const date = new Date('2025-03-20T13:00:00.000Z');
      const formatted = formatDateInTenantTimeZone(
        date,
        'Europe/Madrid',
        'es',
        'datetime',
      );

      expect(formatted).toContain('2025');
      expect(formatted).toMatch(/14:00|14\.00/);
    });

    it('returns empty string for missing dates', () => {
      expect(formatDateInTenantTimeZone(null, 'Europe/Madrid')).toBe('');
    });
  });

  describe('formatReservationDateForEmail', () => {
    it('uses template language and tenant timezone', () => {
      const date = new Date('2025-07-20T12:00:00.000Z');
      const formatted = formatReservationDateForEmail(
        date,
        'Europe/Madrid',
        'ES',
      );

      expect(formatted).toContain('2025');
      expect(formatted).toMatch(/14:00|14\.00/);
    });
  });

  describe('resolveLangEnumToLocale', () => {
    it('maps LANG_ENUM codes to locales', () => {
      expect(resolveLangEnumToLocale('ES')).toBe('es');
      expect(resolveLangEnumToLocale('EN')).toBe('en');
    });
  });
});
