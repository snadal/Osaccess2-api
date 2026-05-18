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

export async function buildSubSpacesWithLockSlots(params: {
  spaces: Space[];
  policySubSpaces: SubSpace[];
  listLockSlotsUseCase: ListLockSlotsUseCase;
}): Promise<SubSpaceWithLockSlots[]> {
  const { spaces, policySubSpaces, listLockSlotsUseCase } = params;
  const spaceIds = spaces.map(space => space.id).filter(Boolean);

  if (policySubSpaces.length === 0 && spaceIds.length === 0) {
    return [];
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

  const lockSlots = (lockSlotsResponse.data ?? []).filter(
    lockSlot => lockSlot?.isActive !== false,
  );

  const subSpaceMap = new Map<number, SubSpaceWithLockSlots>();
  for (const lockSlot of lockSlots) {
    const subSpaceId = lockSlot.subSpaceId ?? lockSlot.subSpace?.id;
    if (!subSpaceId) {
      continue;
    }

    if (!subSpaceMap.has(subSpaceId)) {
      const baseSubSpace = lockSlot.subSpace
        ? { ...lockSlot.subSpace }
        : policySubSpaces.find(subSpace => subSpace.id === subSpaceId);
      subSpaceMap.set(subSpaceId, {
        ...(baseSubSpace ?? { id: subSpaceId }),
        lockSlots: [],
      } as SubSpaceWithLockSlots);
    }
    subSpaceMap.get(subSpaceId).lockSlots.push(lockSlot);
  }

  return Array.from(subSpaceMap.values()).filter(
    subSpace => subSpace?.isActive !== false,
  );
}
