import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { type AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';

import {
  pickLatestAccessKeyByCardUid,
  resolveAccessKeyLastUsedAt,
} from './pick-latest-access-key-by-card-uid.util';

function makeKey(partial: Partial<AccessKey> & { id: number }): AccessKey {
  return {
    type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
    value: '12345',
    ...partial,
  } as AccessKey;
}

describe('pickLatestAccessKeyByCardUid', () => {
  it('returns null for an empty list', () => {
    expect(pickLatestAccessKeyByCardUid([])).toBeNull();
  });

  it('prefers the key with the latest recordedAt', () => {
    const older = makeKey({
      id: 1,
      recordedAt: new Date('2026-01-01T10:00:00Z'),
    });
    const newer = makeKey({
      id: 2,
      recordedAt: new Date('2026-06-01T10:00:00Z'),
    });

    expect(pickLatestAccessKeyByCardUid([older, newer])).toBe(newer);
  });

  it('falls back to id when timestamps tie', () => {
    const left = makeKey({
      id: 1,
      createdAt: new Date('2026-01-01T10:00:00Z'),
    });
    const right = makeKey({
      id: 9,
      createdAt: new Date('2026-01-01T10:00:00Z'),
    });

    expect(pickLatestAccessKeyByCardUid([left, right])).toBe(right);
  });
});

describe('resolveAccessKeyLastUsedAt', () => {
  it('prefers recordedAt over createdAt', () => {
    const key = makeKey({
      id: 1,
      recordedAt: new Date('2026-05-01T00:00:00Z'),
      createdAt: new Date('2026-01-01T00:00:00Z'),
    });

    expect(resolveAccessKeyLastUsedAt(key)).toEqual(key.recordedAt);
  });
});
