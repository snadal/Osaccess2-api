import { buildCardUidLookupCandidates } from './card-uid-lookup-candidates.util';

/** True when two reader/API UID strings refer to the same physical card. */
export function cardUidsMatch(
  left: string | null | undefined,
  right: string | null | undefined,
): boolean {
  const a = left?.trim();
  const b = right?.trim();
  if (!a || !b) {
    return false;
  }

  const candidatesA = new Set(buildCardUidLookupCandidates(a));
  return buildCardUidLookupCandidates(b).some(candidate =>
    candidatesA.has(candidate),
  );
}
