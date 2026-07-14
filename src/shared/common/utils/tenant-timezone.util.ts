/**
 * Tenant timezone helpers — use ONLY at outbound integration/display boundaries.
 *
 * Do NOT use for:
 * - PostgreSQL timestamptz fields (validFrom, validTo, …)
 * - REST API request/response bodies (always UTC ISO / epoch UTC)
 * - AccessProvisioningTask payloads persisted in the database
 *
 * Use for:
 * - Live calls to Omnilock, CardOSAccess UPSM generation
 * - Email template date rendering (display strings, not stored)
 *
 * TT Lock offline PIN: pass stored UTC instants via `toTtLockOfflinePasscodeValidityEpochs`.
 * PasswordManager (Sciener port) reads process-local Date parts — the Node.js runtime TZ
 * must match `tenant.timeZone`. See `src/lib/sciener/tt-lock/README.md`.
 */

export interface ExternalServiceValidityEpochs {
  startDate: number;
  endDate: number;
}

export interface DateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export interface UtcValidityEpochStrings {
  startDate: string;
  endDate: string;
}

/**
 * Converts a UTC instant to epoch ms representing wall-clock time in the tenant
 * IANA timezone. Omnilock and CardOSAccess interpret validity windows this way.
 */
export function utcInstantToTenantLocalEpochMs(
  date: Date,
  timeZone?: string | null,
): number {
  if (!timeZone || timeZone === 'UTC') {
    return date.getTime();
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes): number =>
    parseInt(parts.find(part => part.type === type)?.value ?? '0', 10);

  let hour = get('hour');
  if (hour === 24) {
    hour = 0;
  }

  return Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    hour,
    get('minute'),
    get('second'),
  );
}

/** UTC epoch ms from a stored Date — for DB-backed payloads and API contracts. */
export function toUtcEpochMs(date: Date | null | undefined): number | null {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    return null;
  }

  return date.getTime();
}

/** UTC epoch strings for queue payloads (Lambda converts to local before Omnilock). */
export function toUtcValidityEpochStrings(
  validFrom: Date | null | undefined,
  validTo: Date | null | undefined,
): UtcValidityEpochStrings | null {
  const startDate = toUtcEpochMs(validFrom);
  const endDate = toUtcEpochMs(validTo);

  if (startDate === null || endDate === null) {
    return null;
  }

  return {
    startDate: startDate.toString(),
    endDate: endDate.toString(),
  };
}

/** Single date → tenant-local epoch ms before calling Omnilock or CardOSAccess. */
export function toExternalServiceEpochMs(
  date: Date | null | undefined,
  timeZone?: string | null,
): number | null {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    return null;
  }

  return utcInstantToTenantLocalEpochMs(date, timeZone);
}

/** Y-M-D and time-of-day of a UTC instant in the given IANA timezone. */
export function getDateTimePartsInTimeZone(
  date: Date,
  timeZone: string = 'UTC',
): DateTimeParts {
  if (!timeZone || timeZone === 'UTC') {
    return {
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
      hour: date.getUTCHours(),
      minute: date.getUTCMinutes(),
      second: date.getUTCSeconds(),
    };
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes): number =>
    parseInt(parts.find(part => part.type === type)?.value ?? '0', 10);

  let hour = read('hour');
  if (hour === 24) {
    hour = 0;
  }

  return {
    year: read('year'),
    month: read('month'),
    day: read('day'),
    hour,
    minute: read('minute'),
    second: read('second'),
  };
}

/**
 * Validity window for TT Lock offline PIN — raw UTC instants from DB (Sciener App.js).
 * No tenant conversion: PasswordManager uses the process-local timezone when decoding epochs.
 */
export function toTtLockOfflinePasscodeValidityEpochs(
  validFrom: Date | null | undefined,
  validTo: Date | null | undefined,
): ExternalServiceValidityEpochs | null {
  const startDate = toUtcEpochMs(validFrom);
  const endDate = toUtcEpochMs(validTo);

  if (startDate === null || endDate === null) {
    return null;
  }

  return { startDate, endDate };
}

/** Validity window for lock integrations (validFrom / validTo from AccessCredential). */
export function toExternalServiceValidityEpochs(
  validFrom: Date | null | undefined,
  validTo: Date | null | undefined,
  timeZone?: string | null,
): ExternalServiceValidityEpochs | null {
  const startDate = toExternalServiceEpochMs(validFrom, timeZone);
  const endDate = toExternalServiceEpochMs(validTo, timeZone);

  if (startDate === null || endDate === null) {
    return null;
  }

  return { startDate, endDate };
}

/** Maps LANG_ENUM values (EN, ES, …) to BCP 47 locales for Intl formatters. */
export function resolveLangEnumToLocale(language?: string | null): string {
  switch (language?.toUpperCase()) {
    case 'ES':
      return 'es';
    case 'IT':
      return 'it';
    case 'FR':
      return 'fr';
    case 'DE':
      return 'de';
    default:
      return 'en';
  }
}

/** Formats a UTC instant for display in the tenant timezone (emails, UI strings). */
export function formatDateInTenantTimeZone(
  dateInput: Date | string | null | undefined,
  timeZone?: string | null,
  locale = 'en',
  format: 'date' | 'datetime' = 'date',
): string {
  if (!dateInput) {
    return '';
  }

  const date =
    dateInput instanceof Date ? dateInput : new Date(dateInput as string);
  if (isNaN(date.getTime())) {
    return '';
  }

  const resolvedTimeZone = timeZone || 'UTC';
  const options: Intl.DateTimeFormatOptions =
    format === 'datetime'
      ? {
          timeZone: resolvedTimeZone,
          day: 'numeric',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }
      : {
          timeZone: resolvedTimeZone,
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        };

  return new Intl.DateTimeFormat(locale, options).format(date);
}

/** Reservation validity labels for email templates (check-in / check-out). */
export function formatReservationDateForEmail(
  date: Date | null | undefined,
  timeZone: string | null | undefined,
  language: string | null | undefined,
): string {
  return formatDateInTenantTimeZone(
    date,
    timeZone,
    resolveLangEnumToLocale(language),
    'datetime',
  );
}
