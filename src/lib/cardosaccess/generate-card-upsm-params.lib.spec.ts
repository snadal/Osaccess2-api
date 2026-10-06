/**
 * Unit tests for generateCardUpsmParams.
 *
 * OmnitecEncryptor and ScienerTTLockHotel are mocked so that
 * validation logic can be tested without real cryptographic calls.
 */

// ── mocks ────────────────────────────────────────────────────────────────────

jest.mock('src/lib/omnitec/cryptography/omnitec-encryptor.lib', () => ({
  OmnitecEncryptor: {
    encrypt: jest.fn((s: string) => `enc(${s})`),
  },
}));

jest.mock('src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib', () => ({
  ScienerTTLockHotel: {
    newInstanceByHotelData: jest.fn(),
    getHotelInfoFromHotelData: jest.fn(() => 'HOTELINFO'),
    getIcKeyFromHotelData: jest.fn(() => 'ICKEY'),
  },
}));

import { OmnitecEncryptor } from 'src/lib/omnitec/cryptography/omnitec-encryptor.lib';

import {
  CardUpsmParamsError,
  excludeUidsFromBlackList,
  findBlackListEntryForCardUid,
  generateCardUpsmParams,
  type GenerateCardUpsmParamsInput,
  mergeBlackListEntriesByUid,
} from './generate-card-upsm-params.lib';

// ── fixtures ──────────────────────────────────────────────────────────────────

const FUTURE_FROM = new Date(Date.now() + 1_000);
const FUTURE_TO = new Date(Date.now() + 86_400_000); // +1 day

function makeSubSpace(buildNo = 1, floorNo = 2): any {
  return {
    space: {
      floor: {
        floorNo,
        building: { buildNo },
      },
    },
  };
}

function makeLockSlot(
  id = 1,
  lockOverrides: Partial<any> = {},
  subSpaceOverrides: Partial<any> = {},
): any {
  return {
    id,
    lock: {
      externalId: `ext-${id}`,
      macAddress: 'AA:BB:CC:DD:EE:FF',
      timezoneOffset: 3600,
      ...lockOverrides,
    },
    subSpace: { ...makeSubSpace(), ...subSpaceOverrides },
  };
}

function makeTenant(overrides: Partial<any> = {}): any {
  return {
    omnilockHotelData: JSON.stringify({
      hotelNumber: 1,
      icKey: 'abc',
      aesKey: 'def',
    }),
    ...overrides,
  };
}

function makeInput(
  overrides: Partial<GenerateCardUpsmParamsInput> = {},
): GenerateCardUpsmParamsInput {
  return {
    lockSlots: [makeLockSlot()],
    tenant: makeTenant(),
    cardEncoderSectors: 'SECTORS',
    validFrom: FUTURE_FROM,
    validTo: FUTURE_TO,
    allowLockOut: false,
    ...overrides,
  };
}

// ── happy path ────────────────────────────────────────────────────────────────

describe('generateCardUpsmParams — happy path', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns a well-shaped output object', () => {
    const result = generateCardUpsmParams(makeInput());

    expect(result.useACR).toBe('1');
    expect(result.cHotel).toBeNull();
    expect(typeof result.hotelInfo).toBe('string');
    expect(typeof result.upkeySectors).toBe('string');
    expect(typeof result.icKey).toBe('string');
    expect(typeof result.signature).toBe('string');
    expect(Array.isArray(result.upkeyList)).toBe(true);
    expect(result.upkeyList.length).toBeGreaterThan(0);
  });

  it('builds one upkey entry per lockSlot', () => {
    const result = generateCardUpsmParams(
      makeInput({ lockSlots: [makeLockSlot(1), makeLockSlot(2)] }),
    );
    expect(result.upkeyList[0].list).toHaveLength(2);
  });

  it('maps allowLockOut: true to 1 in each upkey entry', () => {
    const result = generateCardUpsmParams(makeInput({ allowLockOut: true }));
    expect(result.upkeyList[0].list[0].allowLockOut).toBe(1);
  });

  it('maps allowLockOut: false to 0 in each upkey entry', () => {
    const result = generateCardUpsmParams(makeInput({ allowLockOut: false }));
    expect(result.upkeyList[0].list[0].allowLockOut).toBe(0);
  });

  it('uses cardEncoderSectors as upkeySectors', () => {
    const result = generateCardUpsmParams(
      makeInput({ cardEncoderSectors: 'MY_SECTORS' }),
    );
    expect(result.upkeySectors).toBe('MY_SECTORS');
  });

  it('accepts omnilockHotelData as a plain object (not JSON string)', () => {
    const tenant = makeTenant({
      omnilockHotelData: { hotelNumber: 1, icKey: 'abc', aesKey: 'def' },
    });
    expect(() => generateCardUpsmParams(makeInput({ tenant }))).not.toThrow();
  });

  it('calls OmnitecEncryptor.encrypt at least once', () => {
    generateCardUpsmParams(makeInput());
    expect(OmnitecEncryptor.encrypt).toHaveBeenCalled();
  });

  it('omits startDate unless useCardOSAccess3GenerateSectorDataV2 is true', () => {
    const withoutFlag = generateCardUpsmParams(makeInput());
    expect(withoutFlag.upkeyList[0].list[0]).not.toHaveProperty('startDate');

    const withFlag = generateCardUpsmParams(
      makeInput({ useCardOSAccess3GenerateSectorDataV2: true }),
    );
    const entry = withFlag.upkeyList[0].list[0];
    expect(entry.startDate).toBe(FUTURE_FROM.getTime());
    expect(entry.signature).toBe(
      `enc(HOTELINFO12AA:BB:CC:DD:EE:FF${entry.startDate}${entry.endDate}${entry.allowLockOut}${entry.timezoneRawOffset})`,
    );
  });

  it('reuses a provided hotelInfo in the header and in each lock signature', () => {
    const result = generateCardUpsmParams(makeInput({ hotelInfo: 'FROZEN' }));
    const entry = result.upkeyList[0].list[0];

    expect(result.hotelInfo).toBe('FROZEN');
    expect(entry.hotelInfo).toBe('FROZEN');
    expect(result.signature).toBe('enc(1FROZENSECTORSenc(ICKEY))');
    expect(entry.signature).toContain('FROZEN');
  });

  it('does not include blackList when blackList is omitted', () => {
    const result = generateCardUpsmParams(makeInput());
    expect(result.upkeyList[0].blackList).toBeUndefined();
  });

  it('builds blackList entries with endDate from each entry validTo', () => {
    const uidValidTo = new Date(FUTURE_TO.getTime() + 86_400_000);
    const result = generateCardUpsmParams(
      makeInput({
        blackList: [{ uid: '8d18dff0', validTo: uidValidTo }],
      }),
    );

    const blackList = result.upkeyList[0].blackList;
    expect(blackList).toHaveLength(1);
    expect(blackList?.[0]).toMatchObject({
      hotelInfo: 'HOTELINFO',
      uid: '8D18DFF0',
    });
    expect(blackList?.[0].endDate).not.toBe(
      result.upkeyList[0].list[0].endDate,
    );
    expect(blackList?.[0].signature).toMatch(/^enc\(HOTELINFO\d+8D18DFF0\)$/);
  });

  it('uses the latest validTo when the same UID appears more than once', () => {
    const earlier = FUTURE_TO;
    const later = new Date(FUTURE_TO.getTime() + 7 * 86_400_000);

    const mergedOnly = mergeBlackListEntriesByUid([
      { uid: '8D18DFF0', validTo: earlier },
      { uid: '8d18dff0', validTo: later },
    ]);

    const expected = generateCardUpsmParams(
      makeInput({ blackList: mergedOnly }),
    );

    const result = generateCardUpsmParams(
      makeInput({
        blackList: [
          { uid: '8D18DFF0', validTo: earlier },
          { uid: '8d18dff0', validTo: later },
        ],
      }),
    );

    expect(result.upkeyList[0].blackList?.[0].endDate).toBe(
      expected.upkeyList[0].blackList?.[0].endDate,
    );
  });

  it('normalizes blackList UIDs to uppercase hex without separators', () => {
    const result = generateCardUpsmParams(
      makeInput({
        blackList: [{ uid: '8d:18-df f0', validTo: FUTURE_TO }],
      }),
    );

    expect(result.upkeyList[0].blackList?.[0].uid).toBe('8D18DFF0');
  });

  it('encrypts blackList signature from hotelInfo + entry endDate + uid', () => {
    generateCardUpsmParams(
      makeInput({
        blackList: [{ uid: '8D18DFF0', validTo: FUTURE_TO }],
      }),
    );

    const blackListCall = (
      OmnitecEncryptor.encrypt as jest.Mock
    ).mock.calls.find(([payload]) =>
      /^HOTELINFO\d+8D18DFF0$/.test(String(payload)),
    );

    expect(blackListCall).toBeDefined();
  });
});

// ── date validation ───────────────────────────────────────────────────────────

describe('generateCardUpsmParams — date validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws CardUpsmParamsError when validFrom is missing', () => {
    expect(() =>
      generateCardUpsmParams(makeInput({ validFrom: null as any })),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws CardUpsmParamsError when validTo is missing', () => {
    expect(() =>
      generateCardUpsmParams(makeInput({ validTo: null as any })),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when validFrom is not a Date instance', () => {
    expect(() =>
      generateCardUpsmParams(makeInput({ validFrom: 'not-a-date' as any })),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when validFrom >= validTo', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ validFrom: FUTURE_TO, validTo: FUTURE_FROM }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when validFrom equals validTo', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ validFrom: FUTURE_TO, validTo: FUTURE_TO }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when validTo is in the past', () => {
    const past = new Date(Date.now() - 86_400_000);
    const evenEarlier = new Date(Date.now() - 2 * 86_400_000);
    expect(() =>
      generateCardUpsmParams(
        makeInput({ validFrom: evenEarlier, validTo: past }),
      ),
    ).toThrow(CardUpsmParamsError);
  });
});

// ── allowLockOut validation ───────────────────────────────────────────────────

describe('generateCardUpsmParams — allowLockOut validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when allowLockOut is undefined', () => {
    expect(() =>
      generateCardUpsmParams(makeInput({ allowLockOut: undefined as any })),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when allowLockOut is 1 (numeric) instead of boolean true', () => {
    expect(() =>
      generateCardUpsmParams(makeInput({ allowLockOut: 1 as any })),
    ).toThrow(CardUpsmParamsError);
  });
});

// ── tenant validation ─────────────────────────────────────────────────────────

describe('generateCardUpsmParams — tenant validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when tenant is null', () => {
    expect(() =>
      generateCardUpsmParams(makeInput({ tenant: null as any })),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when omnilockHotelData is missing', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ tenant: makeTenant({ omnilockHotelData: null }) }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when cardEncoderSectors is missing', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ cardEncoderSectors: null as unknown as string }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when cardEncoderSectors is an empty string', () => {
    expect(() =>
      generateCardUpsmParams(makeInput({ cardEncoderSectors: '   ' })),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when omnilockHotelData is invalid JSON string', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ tenant: makeTenant({ omnilockHotelData: 'not-json' }) }),
      ),
    ).toThrow(CardUpsmParamsError);
  });
});

// ── lockSlots validation ──────────────────────────────────────────────────────

describe('generateCardUpsmParams — lockSlots validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when lockSlots is empty', () => {
    expect(() => generateCardUpsmParams(makeInput({ lockSlots: [] }))).toThrow(
      CardUpsmParamsError,
    );
  });

  it('throws when a lockSlot has no lock', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [{ id: 1, lock: null, subSpace: makeSubSpace() }],
        }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when a lockSlot lock has no externalId', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ lockSlots: [makeLockSlot(1, { externalId: null })] }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when building.buildNo is missing', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [
            makeLockSlot(
              1,
              {},
              { space: { floor: { floorNo: 2, building: { buildNo: null } } } },
            ),
          ],
        }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when floor.floorNo is NaN', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [
            makeLockSlot(
              1,
              {},
              {
                space: {
                  floor: { floorNo: 'not-a-number', building: { buildNo: 1 } },
                },
              },
            ),
          ],
        }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when macAddress is missing', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ lockSlots: [makeLockSlot(1, { macAddress: '' })] }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when timezoneOffset is undefined', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [makeLockSlot(1, { timezoneOffset: undefined })],
        }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('includes the failing lockSlot id in the error message', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [{ id: 42, lock: null, subSpace: makeSubSpace() }],
        }),
      ),
    ).toThrow(/42/);
  });

  it('throws when lock.buildNo does not match building.buildNo', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [
            makeLockSlot(1, { buildNo: 99 }, makeSubSpace(1, 2)), // lock says 99, building says 1
          ],
        }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when lock.floorNo does not match floor.floorNo', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [
            makeLockSlot(1, { floorNo: 99 }, makeSubSpace(1, 2)), // lock says 99, floor says 2
          ],
        }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('does not throw when lock buildNo/floorNo are null (no confirmation data)', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [
            makeLockSlot(
              1,
              { buildNo: null, floorNo: null },
              makeSubSpace(1, 2),
            ),
          ],
        }),
      ),
    ).not.toThrow();
  });

  it('does not throw when lock buildNo/floorNo match the hierarchy', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: [
            makeLockSlot(1, { buildNo: 1, floorNo: 2 }, makeSubSpace(1, 2)),
          ],
        }),
      ),
    ).not.toThrow();
  });
});

// ── upkey output values ───────────────────────────────────────────────────────

describe('generateCardUpsmParams — upkey output values', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses building.buildNo and floor.floorNo (not lock values) in each upkey entry', () => {
    const result = generateCardUpsmParams(
      makeInput({
        lockSlots: [makeLockSlot(1, {}, makeSubSpace(7, 13))],
      }),
    );
    const entry = result.upkeyList[0].list[0];
    expect(entry.buildNo).toBe(7);
    expect(entry.floorNo).toBe(13);
  });

  it('encrypts cardEncoderSectors (not a hardcoded string) for upkeyList signature', () => {
    const sectors = 'MY_CUSTOM_SECTORS';
    generateCardUpsmParams(makeInput({ cardEncoderSectors: sectors }));
    // The mock encrypt returns `enc(<input>)`, so the signature must be enc(MY_CUSTOM_SECTORS)
    expect(OmnitecEncryptor.encrypt).toHaveBeenCalledWith(sectors);
  });

  it('upkeyList[0].signature matches encrypt(cardEncoderSectors)', () => {
    const sectors = 'TENANT_SECTORS';
    const result = generateCardUpsmParams(
      makeInput({ cardEncoderSectors: sectors }),
    );
    expect(result.upkeyList[0].signature).toBe(`enc(${sectors})`);
  });
});

// ── blackList validation ──────────────────────────────────────────────────

describe('mergeBlackListEntriesByUid', () => {
  it('keeps the latest validTo for duplicate UIDs', () => {
    const earlier = new Date('2026-01-01T00:00:00.000Z');
    const later = new Date('2026-06-01T00:00:00.000Z');

    expect(
      mergeBlackListEntriesByUid([
        { uid: '8D18DFF0', validTo: earlier },
        { uid: '8d18dff0', validTo: later },
      ]),
    ).toEqual([{ uid: '8D18DFF0', validTo: later }]);
  });

  it('returns an empty array for empty input', () => {
    expect(mergeBlackListEntriesByUid([])).toEqual([]);
  });

  it('preserves distinct UIDs with their own validTo values', () => {
    const first = new Date('2026-07-16T00:00:00.000Z');
    const second = new Date('2026-07-20T00:00:00.000Z');

    expect(
      mergeBlackListEntriesByUid([
        { uid: '8D18DFF0', validTo: first },
        { uid: 'AABBCCDD', validTo: second },
      ]),
    ).toEqual([
      { uid: '8D18DFF0', validTo: first },
      { uid: 'AABBCCDD', validTo: second },
    ]);
  });

  it('normalizes UID casing before deduplication', () => {
    const earlier = new Date('2026-07-16T00:00:00.000Z');
    const later = new Date('2026-07-20T00:00:00.000Z');

    expect(
      mergeBlackListEntriesByUid([
        { uid: 'aa:bb-cc dd', validTo: earlier },
        { uid: 'AABBCCDD', validTo: later },
      ]),
    ).toEqual([{ uid: 'AABBCCDD', validTo: later }]);
  });
});

describe('generateCardUpsmParams — blackList output', () => {
  beforeEach(() => jest.clearAllMocks());

  it('assigns a different endDate to each blackList UID based on its validTo', () => {
    const firstValidTo = new Date(FUTURE_TO.getTime() + 86_400_000);
    const secondValidTo = new Date(FUTURE_TO.getTime() + 3 * 86_400_000);

    const result = generateCardUpsmParams(
      makeInput({
        blackList: [
          { uid: '8D18DFF0', validTo: firstValidTo },
          { uid: 'AABBCCDD', validTo: secondValidTo },
        ],
      }),
    );

    const blackList = result.upkeyList[0].blackList ?? [];
    expect(blackList).toHaveLength(2);
    expect(blackList[0].endDate).not.toBe(blackList[1].endDate);
    expect(blackList[0].endDate).not.toBe(result.upkeyList[0].list[0].endDate);
  });

  it('signs each blackList row with its own endDate', () => {
    const uidValidTo = new Date(FUTURE_TO.getTime() + 5 * 86_400_000);

    generateCardUpsmParams(
      makeInput({
        blackList: [{ uid: '8D18DFF0', validTo: uidValidTo }],
      }),
    );

    const signatures = (OmnitecEncryptor.encrypt as jest.Mock).mock.calls.map(
      ([payload]) => String(payload),
    );

    const blackListSignature = signatures.find(payload =>
      /HOTELINFO\d+8D18DFF0$/.test(payload),
    );
    const listSignature = signatures.find(payload =>
      /HOTELINFO\d+[12]AA:BB:CC:DD:EE:FF/.test(payload),
    );

    expect(blackListSignature).toBeDefined();
    expect(listSignature).toBeDefined();
    expect(blackListSignature).not.toBe(listSignature);
  });

  it('includes list and blackList together in the same upkeyList entry', () => {
    const result = generateCardUpsmParams(
      makeInput({
        blackList: [{ uid: '8D18DFF0', validTo: FUTURE_TO }],
      }),
    );

    expect(result.upkeyList[0].list).toHaveLength(1);
    expect(result.upkeyList[0].blackList).toHaveLength(1);
  });

  it('omits blackList when the only entry matches excludeBlackListUids', () => {
    const result = generateCardUpsmParams(
      makeInput({
        blackList: [{ uid: '8D18DFF0', validTo: FUTURE_TO }],
        excludeBlackListUids: ['8d18dff0'],
      }),
    );

    expect(result.upkeyList[0].blackList).toBeUndefined();
  });

  it('keeps other blackList UIDs when excludeBlackListUids matches one card', () => {
    const result = generateCardUpsmParams(
      makeInput({
        blackList: [
          { uid: '8D18DFF0', validTo: FUTURE_TO },
          { uid: 'AABBCCDD', validTo: FUTURE_TO },
        ],
        excludeBlackListUids: ['8D18DFF0'],
      }),
    );

    expect(result.upkeyList[0].blackList).toHaveLength(1);
    expect(result.upkeyList[0].blackList?.[0].uid).toBe('AABBCCDD');
  });

  it('excludes blackList entry when excludeBlackListUids uses decimal UID', () => {
    const result = generateCardUpsmParams(
      makeInput({
        blackList: [{ uid: 'C61A8B3A', validTo: FUTURE_TO }],
        excludeBlackListUids: ['3323628346'],
      }),
    );

    expect(result.upkeyList[0].blackList).toBeUndefined();
  });
});

describe('findBlackListEntryForCardUid', () => {
  it('returns matching entry for decimal UID', () => {
    const entry = { uid: 'C61A8B3A', validTo: FUTURE_TO };
    expect(findBlackListEntryForCardUid([entry], '3323628346')).toEqual(entry);
  });

  it('returns null when UID is not blacklisted', () => {
    expect(
      findBlackListEntryForCardUid(
        [{ uid: 'C61A8B3A', validTo: FUTURE_TO }],
        '1234567890',
      ),
    ).toBeNull();
  });
});

describe('excludeUidsFromBlackList', () => {
  it('returns entries unchanged when exclude list is empty', () => {
    const entries = [{ uid: '8D18DFF0', validTo: FUTURE_TO }];
    expect(excludeUidsFromBlackList(entries, [])).toEqual(entries);
  });

  it('filters matching hex UIDs', () => {
    expect(
      excludeUidsFromBlackList(
        [
          { uid: '8D18DFF0', validTo: FUTURE_TO },
          { uid: 'AABBCCDD', validTo: FUTURE_TO },
        ],
        ['8d:18-df f0'],
      ),
    ).toEqual([{ uid: 'AABBCCDD', validTo: FUTURE_TO }]);
  });
});

describe('generateCardUpsmParams — blackList validation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws when blackList is an empty array', () => {
    expect(() => generateCardUpsmParams(makeInput({ blackList: [] }))).toThrow(
      CardUpsmParamsError,
    );
  });

  it('throws when a blackList UID is not hex', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ blackList: [{ uid: 'not-hex', validTo: FUTURE_TO }] }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when a blackList entry has an invalid validTo', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          blackList: [{ uid: '8D18DFF0', validTo: 'invalid' as any }],
        }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when blackList is not an array', () => {
    expect(() =>
      generateCardUpsmParams(makeInput({ blackList: 'bad' as any })),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when a blackList UID is blank', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ blackList: [{ uid: '   ', validTo: FUTURE_TO }] }),
      ),
    ).toThrow(CardUpsmParamsError);
  });
});

describe('generateCardUpsmParams — list + blackList entry limit', () => {
  beforeEach(() => jest.clearAllMocks());

  function makeLockSlots(count: number) {
    return Array.from({ length: count }, (_, index) => makeLockSlot(index + 1));
  }

  function makeBlackList(count: number) {
    return Array.from({ length: count }, (_, index) => ({
      uid: (index + 1).toString(16).padStart(8, '0').toUpperCase(),
      validTo: FUTURE_TO,
    }));
  }

  it('allows exactly 40 combined list and blackList entries', () => {
    const result = generateCardUpsmParams(
      makeInput({
        lockSlots: makeLockSlots(25),
        blackList: makeBlackList(15),
      }),
    );

    expect(result.upkeyList[0].list).toHaveLength(25);
    expect(result.upkeyList[0].blackList).toHaveLength(15);
  });

  it('throws when combined list and blackList entries exceed 40', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: makeLockSlots(25),
          blackList: makeBlackList(16),
        }),
      ),
    ).toThrow(/at most 40 combined upkey list and blackList entries/);
  });

  it('counts blackList after excludeBlackListUids for the limit', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: makeLockSlots(40),
          blackList: [{ uid: '8D18DFF0', validTo: FUTURE_TO }],
          excludeBlackListUids: ['8D18DFF0'],
        }),
      ),
    ).not.toThrow();

    expect(() =>
      generateCardUpsmParams(
        makeInput({
          lockSlots: makeLockSlots(40),
          blackList: [{ uid: 'AABBCCDD', validTo: FUTURE_TO }],
        }),
      ),
    ).toThrow(/at most 40 combined upkey list and blackList entries/);
  });
});

// ── CardUpsmParamsError ───────────────────────────────────────────────────────

describe('CardUpsmParamsError', () => {
  it('has the correct name', () => {
    const err = new CardUpsmParamsError('test message');
    expect(err.name).toBe('CardUpsmParamsError');
    expect(err.message).toBe('test message');
    expect(err).toBeInstanceOf(Error);
  });
});
