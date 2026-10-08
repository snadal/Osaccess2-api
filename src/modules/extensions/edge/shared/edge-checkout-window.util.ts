import { getDateTimePartsInTimeZone } from 'src/shared/common/utils/tenant-timezone.util';

const CHECKOUT_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export class EdgeCheckoutWindowError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EdgeCheckoutWindowError';
  }
}

export interface EdgeCheckoutWindow {
  /** 00:00 local on the day before `checkoutDate`. */
  validFrom: Date;
  /** 12:00 local on `checkoutDate`. */
  validTo: Date;
}

export function assertCheckoutDate(date: string): void {
  const match = CHECKOUT_DATE.exec(date);
  if (!match) {
    throw new EdgeCheckoutWindowError(`Invalid checkout date: ${date}`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new EdgeCheckoutWindowError(`Invalid checkout date: ${date}`);
  }
}

export function addCalendarDays(date: string, days: number): string {
  assertCheckoutDate(date);
  const [year, month, day] = date.split('-').map(Number);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * UTC instant of a wall-clock time in an IANA timezone.
 * `generateCardUpsmParams` then turns that instant back into a wall-clock epoch.
 */
export function zonedWallTimeToUtc(
  date: string,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  assertCheckoutDate(date);
  const [year, month, day] = date.split('-').map(Number);
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
  const zone = timeZone?.trim() || 'UTC';
  let utcMs = wallAsUtc;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = getDateTimePartsInTimeZone(new Date(utcMs), zone);
    const observed = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    );
    const delta = observed - wallAsUtc;
    if (delta === 0) {
      return new Date(utcMs);
    }
    utcMs -= delta;
  }

  return new Date(utcMs);
}

/** Previous local day 00:00 through checkout day 12:00 (36h). */
export function edgeCheckoutWindow(
  checkoutDate: string,
  timeZone: string,
): EdgeCheckoutWindow {
  const previousDay = addCalendarDays(checkoutDate, -1);
  return {
    validFrom: zonedWallTimeToUtc(previousDay, 0, 0, timeZone),
    validTo: zonedWallTimeToUtc(checkoutDate, 12, 0, timeZone),
  };
}
