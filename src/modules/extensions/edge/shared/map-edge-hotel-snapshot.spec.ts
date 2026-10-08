import { EdgeOfflineSyncError } from './edge-offline-sync.types';
import {
  type EdgeLockSlotSource,
  mapEdgeHotelSnapshot,
} from './map-edge-hotel-snapshot';

function slot(
  overrides: Partial<EdgeLockSlotSource> & {
    space?: Partial<NonNullable<EdgeLockSlotSource['subSpace']>['space']>;
    lock?: Partial<NonNullable<EdgeLockSlotSource['lock']>>;
  } = {},
): EdgeLockSlotSource {
  const { space, lock, ...rest } = overrides;
  return {
    id: 1,
    isActive: true,
    lock: {
      externalId: 'ext-1',
      macAddress: 'AA:BB:CC:DD:01:01',
      timezoneOffset: 7_200_000,
      ...lock,
    },
    subSpace: {
      isActive: true,
      space: {
        id: 10,
        type: 'ROOM',
        code: 101,
        name: 'Room 101',
        description: 'Door',
        isPrivate: false,
        floor: { floorNo: 1, building: { buildNo: 2 } },
        spaceGroups: [],
        ...space,
      },
    },
    ...rest,
  };
}

describe('mapEdgeHotelSnapshot', () => {
  it('keeps one row per MAC and links common-area MACs onto the room', () => {
    const snapshot = mapEdgeHotelSnapshot([
      slot({
        space: {
          spaceGroups: [
            {
              name: 'default-common-areas:room:10',
              spaces: [
                { id: 10, type: 'ROOM' },
                { id: 20, type: 'COMMON_AREA' },
              ],
            },
          ],
        },
      }),
      slot({
        id: 2,
        lock: {
          externalId: 'ext-2',
          macAddress: 'AA:BB:CC:FF:00:01',
          timezoneOffset: 7_200_000,
        },
        space: {
          id: 20,
          type: 'COMMON_AREA',
          code: 1,
          name: 'Entrance',
          description: 'Main entrance',
          isPrivate: false,
        },
      }),
    ]);

    expect(snapshot.timezoneRawOffset).toBe(7_200_000);
    expect(snapshot.locks.map(lock => lock.macAddress)).toEqual([
      'AA:BB:CC:DD:01:01',
      'AA:BB:CC:FF:00:01',
    ]);
    expect(snapshot.rooms).toEqual([
      {
        id: 10,
        code: '101',
        name: 'Room 101',
        type: 'ROOM',
        spaceGroups: [
          {
            name: 'default-common-areas:room:10',
            type: 'COMMON_AREA',
            lockMacs: ['AA:BB:CC:FF:00:01'],
          },
        ],
      },
    ]);
  });

  it('signs mixed offsets with the most common value and records the conflict', () => {
    const snapshot = mapEdgeHotelSnapshot([
      slot({ id: 1, lock: { timezoneOffset: 7_200_000 } }),
      slot({
        id: 2,
        lock: {
          externalId: 'ext-2',
          macAddress: 'AA:BB:CC:DD:01:02',
          timezoneOffset: 7_200_000,
        },
        space: { id: 11, code: 102 },
      }),
      slot({
        id: 3,
        lock: {
          externalId: 'ext-3',
          macAddress: 'AA:BB:CC:DD:01:03',
          timezoneOffset: 3_600_000,
        },
        space: { id: 12, code: 103 },
      }),
    ]);

    expect(snapshot.timezoneRawOffset).toBe(7_200_000);
    expect(snapshot.timezoneOffsetConflict).toEqual([7_200_000, 3_600_000]);
  });

  it('skips a lock on an inactive space, floor or building', () => {
    const snapshot = mapEdgeHotelSnapshot([
      slot(),
      slot({
        id: 2,
        lock: {
          externalId: 'ext-2',
          macAddress: 'AA:BB:CC:DD:01:02',
          timezoneOffset: 7_200_000,
        },
        space: { id: 11, code: 102, isActive: false },
      }),
      slot({
        id: 3,
        lock: {
          externalId: 'ext-3',
          macAddress: 'AA:BB:CC:DD:01:03',
          timezoneOffset: 7_200_000,
        },
        space: {
          id: 12,
          code: 103,
          floor: { floorNo: 1, isActive: false, building: { buildNo: 2 } },
        },
      }),
    ]);

    expect(snapshot.locks.map(lock => lock.macAddress)).toEqual([
      'AA:BB:CC:DD:01:01',
    ]);
    expect(snapshot.rooms.map(room => room.id)).toEqual([10]);
  });

  it('rejects a hotel with no signable lock', () => {
    expect(() =>
      mapEdgeHotelSnapshot([
        slot({ lock: { macAddress: '', timezoneOffset: 7_200_000 } }),
      ]),
    ).toThrow(EdgeOfflineSyncError);
  });
});
