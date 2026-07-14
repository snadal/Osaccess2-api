const HEX_UID_PATTERN = /^[0-9A-Fa-f]+$/;

/**
 * Builds the set of AccessKey.value strings that may represent the same physical card UID.
 *
 * Historical data may store decimal or hex (check-in once passed hex keycardUid).
 * MIFARE readers sometimes expose byte-reversed 4-byte UIDs.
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

  return [...candidates];
}

function appendReversedFourByteCandidates(
  candidates: Set<string>,
  hex: string,
): void {
  if (hex.length !== 8) {
    return;
  }

  const reversed = hex
    .match(/.{2}/g)
    ?.reverse()
    .join('');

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
