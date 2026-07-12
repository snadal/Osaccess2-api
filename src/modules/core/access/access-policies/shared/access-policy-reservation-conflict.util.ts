import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  type AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import {
  type Space,
  SPACE_ENTITY_TYPE_ENUM,
} from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { type SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { type SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { Brackets, type Repository, type SelectQueryBuilder } from 'typeorm';

/** Problem Details extension code returned when a hotel reservation overlaps existing stays. */
export const CONFLICTING_RESERVATIONS_ERROR_CODE = 'CONFLICTING_RESERVATIONS';

/** True when two half-open validity intervals [from, to) overlap. */
export function accessPolicyDateRangesOverlap(
  rangeAFrom: Date,
  rangeATo: Date,
  rangeBFrom: Date,
  rangeBTo: Date,
): boolean {
  return rangeAFrom < rangeBTo && rangeATo > rangeBFrom;
}

/**
 * Spaces that may appear in hotel check-in UI and participate in reservation conflicts.
 * Private rooms and office-only common areas (canBeReserved=true) are excluded.
 */
export function isSpaceEligibleForHotelCheckin(space: Space): boolean {
  if (!space || space.isActive === false || space.isPrivate) {
    return false;
  }

  if (space.type === SPACE_ENTITY_TYPE_ENUM.COMMON_AREA) {
    return space.canBeReserved !== true;
  }

  return true;
}

/** Resolves space/sub-space ids from the new check-in that should be checked for conflicts. */
export function resolveConflictTargetIds(
  spaces: Space[],
  subSpaces: SubSpace[],
): { spaceIds: number[]; subSpaceIds: number[] } {
  const spaceById = new Map(spaces.map(space => [space.id, space]));

  const conflictSpaceIds = spaces
    .filter(isSpaceEligibleForHotelCheckin)
    .map(space => space.id);

  const conflictSubSpaceIds = subSpaces
    .filter(subSpace => {
      const parentSpace = subSpace.space ?? spaceById.get(subSpace.spaceId);
      return (
        parentSpace !== null &&
        parentSpace !== undefined &&
        isSpaceEligibleForHotelCheckin(parentSpace)
      );
    })
    .map(subSpace => subSpace.id);

  return {
    spaceIds: conflictSpaceIds,
    subSpaceIds: conflictSubSpaceIds,
  };
}

/** True when an existing policy shares at least one target space or sub-space. */
export function accessPoliciesConflictOnTargets(
  existingPolicy: AccessPolicy,
  targetSpaceIds: number[],
  targetSubSpaceIds: number[],
): boolean {
  const policySpaceIds = new Set<number>([
    ...(existingPolicy.spaceIds ?? []),
    ...(existingPolicy.spaces?.map(space => space.id) ?? []),
  ]);
  const policySubSpaceIds = new Set<number>([
    ...(existingPolicy.subSpaceIds ?? []),
    ...(existingPolicy.subSpaces?.map(subSpace => subSpace.id) ?? []),
  ]);

  const hasSpaceOverlap = targetSpaceIds.some(spaceId =>
    policySpaceIds.has(spaceId),
  );
  const hasSubSpaceOverlap = targetSubSpaceIds.some(subSpaceId =>
    policySubSpaceIds.has(subSpaceId),
  );

  return hasSpaceOverlap || hasSubSpaceOverlap;
}

export interface FindConflictingReservedAccessPoliciesParams {
  validFrom: Date;
  validTo: Date;
  targetSpaceIds: number[];
  targetSubSpaceIds: number[];
  extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;
  excludeAccessPolicyId?: number;
  /** When true, includes legacy hotel stays (guest owner HOTEL) in addition to reserved HOTEL policies. */
  includeHotelGuestOwners?: boolean;
}

export interface FindOverlappingReservedAccessPoliciesParams {
  validFrom: Date;
  validTo: Date;
  extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;
  excludeAccessPolicyId?: number;
  includeHotelGuestOwners?: boolean;
}

function applyOverlappingDateFilters(
  queryBuilder: SelectQueryBuilder<AccessPolicy>,
  validFrom: Date,
  validTo: Date,
): void {
  queryBuilder
    .where('accessPolicy.isActive = :isActive', { isActive: true })
    .andWhere('accessPolicy.checkOutAt IS NULL')
    .andWhere('accessPolicy.validFrom IS NOT NULL')
    .andWhere('accessPolicy.validTo IS NOT NULL')
    .andWhere('accessPolicy.validFrom < :validTo', { validTo })
    .andWhere('accessPolicy.validTo > :validFrom', { validFrom });
}

/**
 * Restricts the query to hotel stay policies:
 * - Current schema: isReserved=true with HOTEL extension on policy or guest owner.
 * - Legacy rows: HOTEL guest owner before extension/isReserved were persisted on the policy.
 */
function applyHotelReservationScope(
  queryBuilder: SelectQueryBuilder<AccessPolicy>,
  extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM,
): void {
  queryBuilder.leftJoin('accessPolicy.owner', 'owner');
  queryBuilder.andWhere(
    new Brackets(qb => {
      qb.where(
        'accessPolicy.isReserved = :isReserved AND (accessPolicy.extension = :extension OR owner.extension = :extension)',
        { isReserved: true, extension },
      );
      qb.orWhere(
        '(owner.extension = :extension AND accessPolicy.extension IS NULL)',
        { extension },
      );
    }),
  );
}

/** Loads active reserved policies (without checkout) whose validity range overlaps the given window. */
export async function findOverlappingReservedAccessPolicies(
  accessPolicyRepository: Repository<AccessPolicy>,
  params: FindOverlappingReservedAccessPoliciesParams,
): Promise<AccessPolicy[]> {
  const {
    validFrom,
    validTo,
    extension,
    excludeAccessPolicyId,
    includeHotelGuestOwners = false,
  } = params;

  if (!validFrom || !validTo) {
    return [];
  }

  const queryBuilder = accessPolicyRepository
    .createQueryBuilder('accessPolicy')
    .leftJoinAndSelect(
      `accessPolicy.${ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SPACES}`,
      'space',
    )
    .leftJoinAndSelect(
      `accessPolicy.${ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SUB_SPACES}`,
      'subSpace',
    );

  applyOverlappingDateFilters(queryBuilder, validFrom, validTo);

  if (includeHotelGuestOwners && extension) {
    applyHotelReservationScope(queryBuilder, extension);
  } else {
    queryBuilder.andWhere('accessPolicy.isReserved = :isReserved', {
      isReserved: true,
    });

    if (extension) {
      queryBuilder.andWhere('accessPolicy.extension = :extension', {
        extension,
      });
    }
  }

  if (excludeAccessPolicyId !== null && excludeAccessPolicyId !== undefined) {
    queryBuilder.andWhere('accessPolicy.id != :excludeAccessPolicyId', {
      excludeAccessPolicyId,
    });
  }

  return queryBuilder.getMany();
}

/** Collects unique space ids from policy relations (including sub-space parents). */
export function collectOccupiedSpaceIdsFromPolicies(
  policies: AccessPolicy[],
): number[] {
  const occupiedSpaceIds = new Set<number>();

  for (const policy of policies) {
    const spaceIds = [
      ...(policy.spaceIds ?? []),
      ...(policy.spaces?.map(space => space.id) ?? []),
      ...(policy.subSpaces
        ?.map(subSpace => subSpace.spaceId ?? subSpace.space?.id)
        .filter((id): id is number => id !== null && id !== undefined) ?? []),
    ];

    for (const spaceId of spaceIds) {
      occupiedSpaceIds.add(spaceId);
    }
  }

  return [...occupiedSpaceIds];
}

/**
 * Returns existing policies that would block creating a new reserved stay
 * on the same spaces/sub-spaces and overlapping dates.
 */
export async function findConflictingReservedAccessPolicies(
  accessPolicyRepository: Repository<AccessPolicy>,
  params: FindConflictingReservedAccessPoliciesParams,
): Promise<AccessPolicy[]> {
  const {
    validFrom,
    validTo,
    targetSpaceIds,
    targetSubSpaceIds,
    extension,
    excludeAccessPolicyId,
    includeHotelGuestOwners = false,
  } = params;

  if (!validFrom || !validTo) {
    return [];
  }

  if (targetSpaceIds.length === 0 && targetSubSpaceIds.length === 0) {
    return [];
  }

  const overlappingPolicies = await findOverlappingReservedAccessPolicies(
    accessPolicyRepository,
    {
      validFrom,
      validTo,
      extension,
      excludeAccessPolicyId,
      includeHotelGuestOwners,
    },
  );

  return overlappingPolicies.filter(policy =>
    accessPoliciesConflictOnTargets(policy, targetSpaceIds, targetSubSpaceIds),
  );
}
