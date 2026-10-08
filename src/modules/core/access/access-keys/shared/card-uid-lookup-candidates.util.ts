import {
  inferCardUidEncoding,
  reduceUidTo4,
  reduceUidTo4Decimal,
} from './reduce-uid-to-4.util';

const HEX_UID_PATTERN = /^[0-9A-Fa-f]+$/;

/**
 * Builds the set of AccessKey.value strings that may represent the same physical card UID.
 *
 * Historical data may store decimal or hex (check-in once passed hex keycardUid).
 * MIFARE readers sometimes expose byte-reversed 4-byte UIDs.
 * A 7-byte DESFire / Ultralight AES UID also matches the 4-byte form locks and
 * Upkey report (OSAccess 1 reduceUidTo4, AF170). The reduction is not
 * invertible: a stored 7-byte value is not listed when the query is already
 * 4 bytes. Callers that miss here scan long stored UIDs and reduce those.
 */
export function buildCardUidLookupCandidates(rawValue: string): string[] {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return [];
  }

  const candidates = new Set<string>();
  candidates.add(trimmed);

  const hexNormalized = trimmed.replace(/[\s\-:]/g, '');

  if (/^\d+$/.test(trimmed)) {
    try {
      const hex = BigInt(trimmed).toString(16).toUpperCase();
      candidates.add(hex);
      candidates.add(hex.toLowerCase());
      appendReversedFourByteCandidates(candidates, hex);
    } catch {
      // ignore invalid bigint
    }
  } else if (HEX_UID_PATTERN.test(hexNormalized)) {
    candidates.add(hexNormalized.toUpperCase());
    candidates.add(hexNormalized.toLowerCase());

    try {
      candidates.add(BigInt(`0x${hexNormalized}`).toString());
    } catch {
      // ignore invalid hex
    }

    appendReversedFourByteCandidates(candidates, hexNormalized.toUpperCase());
  }

  appendReducedFourByteCandidates(candidates, trimmed);

  return [...candidates];
}

function appendReversedFourByteCandidates(
  candidates: Set<string>,
  hex: string,
): void {
  if (hex.length !== 8) {
    return;
  }

  const reversed = hex.match(/.{2}/g)?.reverse().join('');

  if (!reversed) {
    return;
  }

  candidates.add(reversed);
  candidates.add(reversed.toLowerCase());

  try {
    candidates.add(BigInt(`0x${reversed}`).toString());
  } catch {
    // ignore invalid hex
  }
}

function appendReducedFourByteCandidates(
  candidates: Set<string>,
  raw: string,
): void {
  try {
    const encoding = inferCardUidEncoding(raw);
    const hex = reduceUidTo4(raw, encoding);
    const decimal = String(reduceUidTo4Decimal(raw, encoding));
    candidates.add(hex);
    candidates.add(hex.toLowerCase());
    candidates.add(decimal);
  } catch {
    // A non-UID value (for example a UPSM payload) has no reduced form.
  }
}
