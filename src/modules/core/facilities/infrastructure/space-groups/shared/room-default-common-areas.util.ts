export const ROOM_DEFAULT_COMMON_AREAS_GROUP_PREFIX =
  'default-common-areas:room:';

export function buildRoomDefaultCommonAreasGroupName(roomId: number): string {
  return `${ROOM_DEFAULT_COMMON_AREAS_GROUP_PREFIX}${roomId}`;
}

export function parseRoomIdFromDefaultGroupName(name: string): number | null {
  if (!name.startsWith(ROOM_DEFAULT_COMMON_AREAS_GROUP_PREFIX)) {
    return null;
  }

  const roomId = Number(
    name.slice(ROOM_DEFAULT_COMMON_AREAS_GROUP_PREFIX.length),
  );
  return Number.isInteger(roomId) ? roomId : null;
}
