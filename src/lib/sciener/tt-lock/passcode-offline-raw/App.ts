/* eslint-disable no-console -- manual CLI script for offline passcode generation */
import {
  generateScienerTTLockOfflinePasscode,
  ScienerTTLockOfflinePasscodeType,
} from '../scienet-tt-lock-offline-passcode.lib';

/** Second hardware-verified lock — see scienet-tt-lock-offline-passcode.lib.spec.ts */
const lockData =
  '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';
const begin = 1784023200000; // 2026-07-14T10:00:00.000Z (12:00 Europe/Madrid)
const end = 1784109600000; // 2026-07-15T10:00:00.000Z (12:00 Europe/Madrid)
const isExclusive = false;

try {
  const password = generateScienerTTLockOfflinePasscode(
    lockData,
    ScienerTTLockOfflinePasscodeType.PERIOD,
    begin,
    end,
    isExclusive,
  );
  console.log('Generated passcode:', password);
} catch (error) {
  console.error('Failed to generate passcode:', (error as Error).message);
}

/*
Usage:
- lockData: Base64 payload from APIOnPremise (stored on lock.data).
- begin / end: UTC epoch ms from the database (same as validFrom / validTo).
- type: ScienerTTLockOfflinePasscodeType (PERIOD = 3 for hotel stays).
- Run: npx ts-node -r tsconfig-paths/register src/lib/sciener/tt-lock/passcode-offline-raw/App.ts
- Runtime TZ must match tenant.timeZone — see ../README.md (Limitations).
- Expected PERIOD passcode for the fixture above: 4810229 (hardware verified).
*/
