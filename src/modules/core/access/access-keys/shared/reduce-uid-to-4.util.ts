/**
 * Canonical UID reduction to 4 bytes.
 *
 * Same criterion as OSAccess 1 `reduceUidTo4` / `reduceUidTo4Decimal`
 * (`OSAccessService/common/utils.js`), used by AF170 (registro-rap) and the
 * grabador match for a 4-byte notify against a stored 7-byte DESFire or
 * Ultralight AES UID. CardOSAccess3 `reduce_uid_to_4` differs for 5- and
 * 6-byte UIDs; this port follows OSAccess 1.
 *
 * Upkey/Omnilock cardNumber is the unsigned 32-bit decimal. A 4-byte Classic
 * UID is unchanged.
 */

export type CardUidEncoding = 'hex' | 'decimal';

export function inferCardUidEncoding(uid: string): CardUidEncoding {
  const trimmed = uid.trim();
  if (/^\d+$/.test(trimmed)) {
    return 'decimal';
  }

  const compact = trimmed.replace(/[\s\-:]/g, '');
  if (/^[0-9A-Fa-f]+$/.test(compact)) {
    return 'hex';
  }

  throw new Error(`reduceUidTo4: invalid UID "${uid}"`);
}

/** 8-char uppercase hex of the reduced 4 bytes. */
export function reduceUidTo4(uid: string, encoding: CardUidEncoding): string {
  const reduced = reduceUidBytesTo4(uidToBytes(uid, encoding));
  return reduced
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

/** Unsigned 32-bit decimal sent to Upkey/Omnilock as cardNumber. */
export function reduceUidTo4Decimal(
  uid: string,
  encoding: CardUidEncoding,
): number {
  const bytes = reduceUidBytesTo4(uidToBytes(uid, encoding));
  return (
    ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0
  );
}

export function reduceStoredUidTo4Decimal(uid: string): number {
  const trimmed = uid.trim();
  return reduceUidTo4Decimal(trimmed, inferCardUidEncoding(trimmed));
}

function uidToBytes(uid: string, encoding: CardUidEncoding): number[] {
  if (encoding !== 'hex' && encoding !== 'decimal') {
    throw new Error(
      `reduceUidTo4: encoding must be "hex" or "decimal", got ${encoding}`,
    );
  }
  if (uid === null || uid === undefined || uid === '') {
    throw new Error('reduceUidTo4: UID vacio');
  }

  let hex: string;
  if (encoding === 'decimal') {
    hex = decimalToHex(String(uid).trim());
  } else {
    hex = String(uid)
      .trim()
      .replace(/[\s\-:]+/g, '')
      .toUpperCase();
    if (!/^[0-9A-F]*$/.test(hex)) {
      throw new Error(`reduceUidTo4: invalid hex UID "${uid}"`);
    }
  }

  // Lengths other than 4 or 7 bytes are high bytes lost as 0x00 (decimal or
  // unpadded hex). Restore them on the left before slicing: 0x0012ABCD must
  // not become 0x12ABCD00.
  if (hex.length <= 8) {
    hex = hex.padStart(8, '0');
  } else if (hex.length <= 14) {
    hex = hex.padStart(14, '0');
  } else if (hex.length % 2) {
    hex = `0${hex}`;
  }

  const bytes: number[] = [];
  for (let index = 0; index < hex.length; index += 2) {
    bytes.push(parseInt(hex.substring(index, index + 2), 16));
  }
  return bytes;
}

function decimalToHex(decimal: string): string {
  if (!/^\d+$/.test(decimal)) {
    throw new Error(`reduceUidTo4: invalid decimal UID "${decimal}"`);
  }

  let digits = decimal.replace(/^0+(?=\d)/, '');
  let hex = '';

  while (digits !== '0') {
    let remainder = 0;
    let quotient = '';

    for (const digit of digits) {
      const current = remainder * 10 + Number(digit);
      quotient += Math.floor(current / 16);
      remainder = current % 16;
    }

    hex = remainder.toString(16) + hex;
    digits = quotient.replace(/^0+(?=\d)/, '');
  }

  return (hex || '0').toUpperCase();
}

function reduceUidBytesTo4(bytes: number[]): number[] {
  let uidBytes = bytes.slice();

  if (uidBytes.length === 4) {
    return uidBytes;
  }

  if (uidBytes.length > 7) {
    uidBytes = uidBytes.slice(-7);
  }

  if (uidBytes.length === 7) {
    const high =
      ((0x00 << 24) |
        (uidBytes[0] << 16) |
        (uidBytes[1] << 8) |
        uidBytes[2]) >>>
      0;
    const low =
      ((uidBytes[3] << 24) |
        (uidBytes[4] << 16) |
        (uidBytes[5] << 8) |
        uidBytes[6]) >>>
      0;
    const reduced = (high + low) >>> 0;
    return [
      (reduced >>> 24) & 0xff,
      (reduced >>> 16) & 0xff,
      (reduced >>> 8) & 0xff,
      reduced & 0xff,
    ];
  }

  if (uidBytes.length > 4) {
    while (uidBytes.length < 7) {
      uidBytes.unshift(0x00);
    }
    return reduceUidBytesTo4(uidBytes);
  }

  while (uidBytes.length < 4) {
    uidBytes.unshift(0x00);
  }

  return uidBytes;
}
