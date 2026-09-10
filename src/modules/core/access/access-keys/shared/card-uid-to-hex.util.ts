import {
  isCardUpsmPayloadJson,
  normalizeCardUidToHex,
} from 'src/lib/cardosaccess/generate-card-upsm-params.lib';

/**
 * Converts a recorded AccessKey.value (decimal or hex UID) to uppercase hex for CardOSAccess.
 * Returns null for UPSM JSON payloads and other non-UID values.
 */
export function cardUidValueToHex(
  rawValue: string | null | undefined,
): string | null {
  const trimmed = rawValue?.trim();
  if (!trimmed || isCardUpsmPayloadJson(trimmed)) {
    return null;
  }

  return normalizeCardUidToHex(trimmed);
}

/** Decimal UID string stored on AccessKey.value after a physical card is encoded. */
export function cardUidToDecimalString(
  rawValue: string | null | undefined,
): string | null {
  const hex = cardUidValueToHex(rawValue);
  if (!hex) {
    const trimmed = rawValue?.trim();
    return trimmed || null;
  }

  return BigInt(`0x${hex}`).toString();
}
