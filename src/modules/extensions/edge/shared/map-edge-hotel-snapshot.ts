import {
  EdgeOfflineSyncError,
  type EdgeSyncLockInput,
  type EdgeSyncRoomInput,
} from './edge-offline-sync.types';

const ROOM = 'ROOM';
const COMMON_AREA = 'COMMON_AREA';

export interface EdgeLockSlotSource {
  id: number;
  isActive?: boolean;
  deletedAt?: Date | null;
  lock: {
    externalId?: string | null;
    macAddress?: string | null;
    timezoneOffset?: number | null;
  } | null;
  subSpace: {
    isActive?: boolean;
    deletedAt?: Date | null;
    space: {
      id: number;
      type: string;
      code?: number | null;
      name?: string | null;
      description?: string | null;
      isPrivate?: boolean;
      isActive?: boolean;
      deletedAt?: Date | null;
      spaceGroups?: Array<{
        name: string;
        isActive?: boolean;
        deletedAt?: Date | null;
        spaces?: Array<{
          id: number;
          type: string;
          isActive?: boolean;
          deletedAt?: Date | null;
        }>;
      }>;
      floor?: {
        floorNo?: number | null;
        isActive?: boolean;
        deletedAt?: Date | null;
        building?: {
          buildNo?: number | null;
          isActive?: boolean;
          deletedAt?: Date | null;
        } | null;
      } | null;
    } | null;
  } | null;
}

export interface EdgeHotelSnapshot {
  locks: EdgeSyncLockInput[];
  rooms: EdgeSyncRoomInput[];
  timezoneRawOffset: number;
  /** More than one stored offset. The signed value is the most common. */
  timezoneOffsetConflict?: number[];
}

export function spaceCodeOf(space: {
  id: number;
  code?: number | null;
}): string {
  if (space.code === null || space.code === undefined) {
    return String(space.id);
  }
  return String(space.code);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isOperational(
  entity:
    | {
        isActive?: boolean;
        deletedAt?: Date | null;
      }
    | null
    | undefined,
): boolean {
  return !!entity && entity.isActive !== false && !entity.deletedAt;
}

/**
 * One offset for the whole hotel, because the client pastes a single value
 * onto every signature. When locks disagree, the most common value wins.
 * Which source the lock firmware actually wants is still open: see README.
 */
function pickHotelTimezoneOffset(offsets: number[]): {
  timezoneRawOffset: number;
  distinctOffsets: number[];
} {
  const counts = new Map<number, number>();
  for (const offset of offsets) {
    counts.set(offset, (counts.get(offset) ?? 0) + 1);
  }

  let best = offsets[0];
  let bestCount = -1;
  for (const [offset, count] of counts) {
    if (count > bestCount) {
      best = offset;
      bestCount = count;
    }
  }

  return { timezoneRawOffset: best, distinctOffsets: [...counts.keys()] };
}
export function mapEdgeHotelSnapshot(
  slots: EdgeLockSlotSource[],
): EdgeHotelSnapshot {
  const locks: EdgeSyncLockInput[] = [];
  const offsets: number[] = [];
  const seenMacs = new Set<string>();

  for (const slot of slots) {
    if (slot.isActive === false || slot.deletedAt) {
      continue;
    }
    const subSpace = slot.subSpace;
    const space = subSpace?.space;
    const lock = slot.lock;
    if (!subSpace || subSpace.isActive === false || subSpace.deletedAt) {
      continue;
    }
    if (!space || !lock) {
      continue;
    }
    if (space.type !== ROOM && space.type !== COMMON_AREA) {
      continue;
    }
    if (
      !isOperational(space) ||
      !isOperational(space.floor) ||
      !isOperational(space.floor?.building)
    ) {
      continue;
    }

    const externalId = lock.externalId?.trim();
    const macAddress = lock.macAddress?.trim();
    const buildNo = space.floor?.building?.buildNo;
    const floorNo = space.floor?.floorNo;
    if (
      !externalId ||
      !macAddress ||
      !isFiniteNumber(lock.timezoneOffset) ||
      !isFiniteNumber(buildNo) ||
      !isFiniteNumber(floorNo)
    ) {
      continue;
    }
    if (seenMacs.has(macAddress)) {
      continue;
    }
    seenMacs.add(macAddress);
    offsets.push(lock.timezoneOffset);

    locks.push({
      id: slot.id,
      externalId,
      macAddress,
      buildNo,
      floorNo,
      spaceId: space.id,
      spaceCode: spaceCodeOf(space),
      spaceName: space.name ?? null,
      spaceDescription: space.description ?? null,
      spaceType: space.type,
      isPrivate: space.isPrivate === true,
    });
  }

  if (locks.length === 0) {
    throw new EdgeOfflineSyncError(
      'No operational locks to sign for Edge offline sync.',
    );
  }

  const picked = pickHotelTimezoneOffset(offsets);

  const macsBySpaceId = new Map<string, string[]>();
  for (const lock of locks) {
    const key = String(lock.spaceId);
    const list = macsBySpaceId.get(key) ?? [];
    list.push(lock.macAddress);
    macsBySpaceId.set(key, list);
  }

  const roomsById = new Map<number, EdgeSyncRoomInput>();
  for (const slot of slots) {
    const space = slot.subSpace?.space;
    if (space?.type !== ROOM) {
      continue;
    }
    if (!locks.some(lock => lock.spaceId === space.id)) {
      continue;
    }
    if (roomsById.has(space.id)) {
      continue;
    }

    const spaceGroups = (space.spaceGroups ?? [])
      .filter(group => group.isActive !== false && !group.deletedAt)
      .map(group => {
        const lockMacs = [
          ...new Set(
            (group.spaces ?? [])
              .filter(
                member => member.type === COMMON_AREA && isOperational(member),
              )
              .flatMap(member => macsBySpaceId.get(String(member.id)) ?? []),
          ),
        ];
        return {
          name: group.name,
          type: 'COMMON_AREA' as const,
          lockMacs,
        };
      })
      .filter(group => group.lockMacs.length > 0);

    roomsById.set(space.id, {
      id: space.id,
      code: spaceCodeOf(space),
      name: space.name ?? null,
      type: 'ROOM',
      spaceGroups,
    });
  }

  return {
    locks,
    rooms: [...roomsById.values()],
    timezoneRawOffset: picked.timezoneRawOffset,
    ...(picked.distinctOffsets.length > 1
      ? { timezoneOffsetConflict: picked.distinctOffsets }
      : {}),
  };
}
