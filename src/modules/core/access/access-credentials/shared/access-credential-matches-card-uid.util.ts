import { cardUidValueToHex } from '../../access-keys/shared/card-uid-to-hex.util';
import { cardUidsMatch } from '../../access-keys/shared/card-uids-match.util';
import type { AccessCredential } from '../entities/access-credential.entity';

/** True when any recorded key on the credential matches the submitted card UID. */
export function accessCredentialMatchesCardUid(
  credential: AccessCredential,
  cardUid: string,
): boolean {
  const trimmedUid = cardUid.trim();
  if (!trimmedUid) {
    return false;
  }

  for (const key of credential.keys ?? []) {
    if (!key.value?.trim()) {
      continue;
    }

    if (cardUidsMatch(key.value, trimmedUid)) {
      return true;
    }

    const hex = cardUidValueToHex(key.value);
    if (hex && cardUidsMatch(hex, trimmedUid)) {
      return true;
    }
  }

  return false;
}
