import { UnprocessableEntityException } from '@nestjs/common';
import { type CardUpsmBlackListInputEntry } from 'src/lib/cardosaccess/generate-card-upsm-params.lib';

export const KEYCARD_UID_BLACKLISTED_ERROR_CODE = 'KEYCARD_UID_BLACKLISTED';

export function throwKeycardUidBlacklistedException(
  entry: CardUpsmBlackListInputEntry,
): never {
  throw new UnprocessableEntityException({
    message:
      'The card UID is blocked on these locks from a prior KEYCARD_OFFLINE stay with overlapping validity.',
    extensions: {
      code: KEYCARD_UID_BLACKLISTED_ERROR_CODE,
      blockedUntil: entry.validTo.toISOString(),
    },
  });
}
