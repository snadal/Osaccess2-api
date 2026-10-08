jest.mock('src/lib/omnitec/cryptography/omnitec-encryptor.lib', () => ({
  OmnitecEncryptor: {
    encrypt: jest.fn((source: string) => `enc(${source})`),
  },
}));

jest.mock('src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib', () => ({
  ScienerTTLockHotel: {
    newInstanceByHotelData: jest.fn(),
    getHotelInfoFromHotelData: jest.fn(() => 'HOTELINFO'),
    getIcKeyFromHotelData: jest.fn(() => 'ICKEY'),
  },
}));

import { buildEdgeOfflineSyncPayload } from './build-edge-offline-sync-payload';
import {
  EdgeOfflineSyncError,
  type EdgeSyncLockInput,
} from './edge-offline-sync.types';

const NOW = new Date('2026-10-05T12:00:00.000Z');
const OPEN_DATE = '2030-06-15';

function lock(overrides: Partial<EdgeSyncLockInput> = {}): EdgeSyncLockInput {
  return {
    id: 1,
    externalId: 'ext-1',
    macAddress: 'AA:BB:CC:DD:01:01',
    buildNo: 2,
    floorNo: 3,
    spaceId: 10,
    spaceCode: '101',
    spaceName: 'Room 101',
    spaceDescription: 'Door',
    spaceType: 'ROOM',
    isPrivate: false,
    ...overrides,
  };
}

describe('buildEdgeOfflineSyncPayload', () => {
  it('signs each MAC with the tenant offset and the checkout wall-clock window', () => {
    const payload = buildEdgeOfflineSyncPayload(
      {
        dates: [OPEN_DATE],
        timeZone: 'Europe/Madrid',
        timezoneRawOffset: 7_200_000,
        hotelName: 'Hotel',
        cardEncoderSectors: 'SECTORS',
        omnilockHotelData: '{"hotelNumber":1}',
        locks: [
          lock({ isPrivate: true }),
          lock({
            id: 2,
            externalId: 'ext-2',
            macAddress: 'AA:BB:CC:FF:00:01',
            spaceId: 20,
            spaceCode: '1',
            spaceName: 'Entrance',
            spaceDescription: 'Main entrance',
            spaceType: 'COMMON_AREA',
            isPrivate: false,
          }),
        ],
        rooms: [],
      },
      NOW,
    );

    const endDate = Date.parse('2030-06-15T12:00:00.000Z');
    const door = payload.accessByDate[OPEN_DATE].locks[0];
    const entrance = payload.accessByDate[OPEN_DATE].locks[1];

    expect(door).toEqual({
      mac: 'AA:BB:CC:DD:01:01',
      passcode: null,
      endDate,
      allowLockOut: 0,
      signature: `enc(HOTELINFO23AA:BB:CC:DD:01:01${endDate}07200000)`,
      buildNo: 2,
      floorNo: 3,
    });
    expect(entrance.allowLockOut).toBe(1);
    expect(entrance.signature).toBe(
      `enc(HOTELINFO23AA:BB:CC:FF:00:01${endDate}17200000)`,
    );
    expect(payload.accessByDate[OPEN_DATE].hotelInfo).toBe('HOTELINFO');
    expect(payload.hotelBase.hotelInfo).toBe('HOTELINFO');
    expect(payload.hotelBase.signature).toBe(
      'enc(1HOTELINFOSECTORSenc(ICKEY))',
    );
    expect(payload.hotelBase.upkeyListSignature).toBe('enc(SECTORS)');
    expect(payload.hotelBase.uidBase.signature).toBe('enc(1HOTELINFOSECTORS)');
    expect(payload.tenant).toEqual({
      hotelName: 'Hotel',
      timezone: 'Europe/Madrid',
      timezoneRawOffset: 7_200_000,
    });
    expect(payload.accessByDate[OPEN_DATE].locks[0]).not.toHaveProperty(
      'timezoneRawOffset',
    );
  });

  it('adds startDate to the lock row only when the V2 flag is on', () => {
    const input = {
      dates: [OPEN_DATE],
      timeZone: 'UTC',
      timezoneRawOffset: 0,
      hotelName: null,
      cardEncoderSectors: 'SECTORS',
      omnilockHotelData: '{}',
      locks: [lock()],
      rooms: [],
    };

    const off = buildEdgeOfflineSyncPayload(input, NOW);
    expect(off.accessByDate[OPEN_DATE].locks[0]).not.toHaveProperty(
      'startDate',
    );

    const on = buildEdgeOfflineSyncPayload(
      { ...input, useCardOSAccess3GenerateSectorDataV2: true },
      NOW,
    );
    const row = on.accessByDate[OPEN_DATE].locks[0];
    const startDate = Date.parse('2030-06-14T00:00:00.000Z');
    const endDate = Date.parse('2030-06-15T12:00:00.000Z');

    expect(row.startDate).toBe(startDate);
    expect(row.endDate).toBe(endDate);
    expect(row.signature).toBe(
      `enc(HOTELINFO23${row.mac}${startDate}${endDate}10)`,
    );
  });

  it('keeps a past checkout date with an empty lock list when another date is still open', () => {
    const payload = buildEdgeOfflineSyncPayload(
      {
        dates: ['2020-01-01', OPEN_DATE],
        timeZone: 'UTC',
        timezoneRawOffset: 0,
        hotelName: null,
        cardEncoderSectors: 'SECTORS',
        omnilockHotelData: '{}',
        locks: [lock()],
        rooms: [],
      },
      NOW,
    );

    expect(payload.accessByDate['2020-01-01'].locks).toEqual([]);
    expect(payload.accessByDate['2020-01-01'].hotelInfo).toBe('HOTELINFO');
    expect(payload.accessByDate[OPEN_DATE].locks).toHaveLength(1);
  });

  it('rejects a request whose checkout windows are already closed', () => {
    expect(() =>
      buildEdgeOfflineSyncPayload(
        {
          dates: ['2026-01-01'],
          timeZone: 'UTC',
          timezoneRawOffset: 0,
          hotelName: null,
          cardEncoderSectors: 'SECTORS',
          omnilockHotelData: '{}',
          locks: [lock()],
          rooms: [],
        },
        NOW,
      ),
    ).toThrow(EdgeOfflineSyncError);
  });
});
