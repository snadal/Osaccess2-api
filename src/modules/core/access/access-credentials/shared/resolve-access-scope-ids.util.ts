export interface AccessScopeEntity {
  spaces?: Array<{ id: number }> | null;
  subSpaces?: Array<{ id: number }> | null;
  spaceIds?: number[] | null;
  subSpaceIds?: number[] | null;
}

function mapRelationIds(
  relations: Array<{ id: number }> | null | undefined,
  relationIds: number[] | null | undefined,
): number[] {
  if (relations?.length) {
    return relations.map(item => item.id);
  }

  return relationIds ?? [];
}

/**
 * Resolves space/sub-space ids from a credential or policy.
 * Prefers loaded relations on `primary`; falls back to relation ids, then `fallback`.
 */
export function resolveAccessScopeIds(
  primary: AccessScopeEntity,
  fallback?: AccessScopeEntity,
): { spaceIds: number[]; subSpaceIds: number[] } {
  const primarySpaceIds = mapRelationIds(primary.spaces, primary.spaceIds);
  const primarySubSpaceIds = mapRelationIds(
    primary.subSpaces,
    primary.subSpaceIds,
  );

  if (primarySpaceIds.length > 0 || primarySubSpaceIds.length > 0) {
    return { spaceIds: primarySpaceIds, subSpaceIds: primarySubSpaceIds };
  }

  return {
    spaceIds: mapRelationIds(fallback?.spaces, fallback?.spaceIds),
    subSpaceIds: mapRelationIds(fallback?.subSpaces, fallback?.subSpaceIds),
  };
}
