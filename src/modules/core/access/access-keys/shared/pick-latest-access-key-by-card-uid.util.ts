import { type AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';

/**
 * Resolves the best timestamp for "last time this UID was associated with a key".
 * Prefers physical card recording time, then updates, then creation.
 */
export function resolveAccessKeyLastUsedAt(key: AccessKey): Date | null {
  const candidates = [key.recordedAt, key.updatedAt, key.createdAt];

  for (const value of candidates) {
    if (value === null || value === undefined) {
      continue;
    }

    const date = value instanceof Date ? value : new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  return null;
}

/**
 * When a physical card UID is reused, multiple access keys may share the same `value`.
 * Returns the most recently used key (latest recording / update / creation).
 */
export function pickLatestAccessKeyByCardUid(
  keys: AccessKey[],
): AccessKey | null {
  if (keys.length === 0) {
    return null;
  }

  if (keys.length === 1) {
    return keys[0];
  }

  return [...keys].sort((left, right) => {
    const leftTime = resolveAccessKeyLastUsedAt(left)?.getTime() ?? 0;
    const rightTime = resolveAccessKeyLastUsedAt(right)?.getTime() ?? 0;

    if (rightTime !== leftTime) {
      return rightTime - leftTime;
    }

    return (right.id ?? 0) - (left.id ?? 0);
  })[0];
}
