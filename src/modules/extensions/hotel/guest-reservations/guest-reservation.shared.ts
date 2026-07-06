import { NotFoundException } from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  type AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { type AccessPolicy } from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import {
  LOCK_SLOT_ENTITY_INCLUDE_ENUM,
  type LockSlot,
} from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { type ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { type Space } from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { type SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';

export function normalizeGuestReservationCode(code: string): string {
  return String(code).trim().toUpperCase();
}

export function assertHotelGuestReservationPolicy(
  accessPolicy: AccessPolicy,
): void {
  if (
    accessPolicy.extension !== SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL ||
    !accessPolicy.isReserved
  ) {
    throw new NotFoundException('Reservation not found.');
  }
}

export function findMobileAccessCredential(
  credentials: AccessCredential[] | undefined,
): AccessCredential | null {
  return (
    credentials?.find(
      credential =>
        credential?.type ===
          ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.MOBILE_ACCESS_KEY &&
        credential?.isActive !== false,
    ) ?? null
  );
}

export interface SubSpaceWithLockSlots extends SubSpace {
  lockSlots: LockSlot[];
}

function seedSubSpaceEntry(params: {
  subSpaceMap: Map<number, SubSpaceWithLockSlots>;
  subSpaceId: number;
  spaceId?: number;
  policySubSpaces: SubSpace[];
}): void {
  const { subSpaceMap, subSpaceId, spaceId, policySubSpaces } = params;
  if (subSpaceMap.has(subSpaceId)) {
    const existing = subSpaceMap.get(subSpaceId);
    if (
      spaceId !== null &&
      spaceId !== undefined &&
      (existing.spaceId === null || existing.spaceId === undefined)
    ) {
      existing.spaceId = spaceId;
    }
    return;
  }

  const fromPolicy = policySubSpaces.find(
    subSpace => subSpace.id === subSpaceId,
  );
  subSpaceMap.set(subSpaceId, {
    ...(fromPolicy ?? { id: subSpaceId }),
    id: subSpaceId,
    spaceId:
      spaceId ?? fromPolicy?.spaceId ?? fromPolicy?.space?.id ?? undefined,
    lockSlots: [],
  } as SubSpaceWithLockSlots);
}

export async function buildSubSpacesWithLockSlots(params: {
  spaces: Space[];
  policySubSpaces: SubSpace[];
  listLockSlotsUseCase: ListLockSlotsUseCase;
  allowedLockSlotIds?: Set<number>;
}): Promise<SubSpaceWithLockSlots[]> {
  const { spaces, policySubSpaces, listLockSlotsUseCase, allowedLockSlotIds } =
    params;
  const spaceIds = spaces.map(space => space.id).filter(Boolean);

  if (policySubSpaces.length === 0 && spaceIds.length === 0) {
    return [];
  }

  const subSpaceMap = new Map<number, SubSpaceWithLockSlots>();

  for (const space of spaces) {
    for (const subSpaceId of space.subSpaceIds ?? []) {
      seedSubSpaceEntry({
        subSpaceMap,
        subSpaceId,
        spaceId: space.id,
        policySubSpaces,
      });
    }
  }

  for (const subSpace of policySubSpaces) {
    seedSubSpaceEntry({
      subSpaceMap,
      subSpaceId: subSpace.id,
      spaceId: subSpace.spaceId ?? subSpace.space?.id,
      policySubSpaces,
    });
  }

  const lockSlotsResponse = await listLockSlotsUseCase.execute({
    ...(policySubSpaces.length > 0
      ? { subSpaceIds: policySubSpaces.map(subSpace => subSpace.id) }
      : { spaceIds }),
    includeDeleted: false,
    includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.SUB_SPACE],
    page: 1,
    limit: 2000,
  });

  let lockSlots = (lockSlotsResponse.data ?? []).filter(
    lockSlot => lockSlot?.isActive !== false,
  );

  if (allowedLockSlotIds && allowedLockSlotIds.size > 0) {
    lockSlots = lockSlots.filter(lockSlot =>
      allowedLockSlotIds.has(lockSlot.id),
    );
  } else {
    lockSlots = lockSlots.filter(
      lockSlot =>
        (lockSlot.lockId !== null && lockSlot.lockId !== undefined) ||
        (lockSlot.lock !== null && lockSlot.lock !== undefined),
    );
  }

  for (const lockSlot of lockSlots) {
    const subSpaceId = lockSlot.subSpaceId ?? lockSlot.subSpace?.id;
    if (!subSpaceId) {
      continue;
    }

    const parentSpaceId =
      lockSlot.subSpace?.spaceId ??
      lockSlot.subSpace?.space?.id ??
      spaces.find(space => space.subSpaceIds?.includes(subSpaceId))?.id;

    seedSubSpaceEntry({
      subSpaceMap,
      subSpaceId,
      spaceId: parentSpaceId,
      policySubSpaces,
    });
    subSpaceMap.get(subSpaceId).lockSlots.push(lockSlot);
  }

  return Array.from(subSpaceMap.values()).filter(
    subSpace =>
      subSpace?.isActive !== false && (subSpace.lockSlots?.length ?? 0) > 0,
  );
}
