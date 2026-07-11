import LockManager from './passcode-offline-raw/controller/lock-manager';

export enum ScienerTTLockOfflinePasscodeType {
  ONCE = 1,
  PERMANENT = 2,
  PERIOD = 3,
  DELETE = 4,
  WEEKENDREP = 5,
  DAILYREP = 6,
  WORKDAYREP = 7,
  MONDAYREP = 8,
  TUESDAYREP = 9,
  WEDNESDAYREP = 10,
  THURSDAYREP = 11,
  FRIDAYREP = 12,
  SATURDAYREP = 13,
  SUNDAYREP = 14,
}

/**
 * Generates a TT Lock offline passcode from lockData returned by APIOnPremise.
 *
 * @param lockData - Base64-encoded lock payload.
 * @param type - Passcode type (see ScienerTTLockOfflinePasscodeType).
 * @param begin - Start timestamp in milliseconds.
 * @param end - End timestamp in milliseconds.
 * @param isExclusive - When true, generates an exclusive passcode variant.
 */
export function generateScienerTTLockOfflinePasscode(
  lockData: string,
  type: ScienerTTLockOfflinePasscodeType | number,
  begin: number,
  end: number,
  isExclusive = false,
): string {
  return LockManager.generatePassword(lockData, type, begin, end, isExclusive);
}

export { LockManager };
