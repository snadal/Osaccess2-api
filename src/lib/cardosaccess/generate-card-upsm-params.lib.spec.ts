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
  generateCardUpsmParams,
  type GenerateCardUpsmParamsInput,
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
    cardEncoderSectors: 'SECTORS',
    ...overrides,
  };
}

function makeInput(
  overrides: Partial<GenerateCardUpsmParamsInput> = {},
): GenerateCardUpsmParamsInput {
  return {
    lockSlots: [makeLockSlot()],
    tenant: makeTenant(),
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
      makeInput({ tenant: makeTenant({ cardEncoderSectors: 'MY_SECTORS' }) }),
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
        makeInput({ tenant: makeTenant({ cardEncoderSectors: null }) }),
      ),
    ).toThrow(CardUpsmParamsError);
  });

  it('throws when cardEncoderSectors is an empty string', () => {
    expect(() =>
      generateCardUpsmParams(
        makeInput({ tenant: makeTenant({ cardEncoderSectors: '   ' }) }),
      ),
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
    generateCardUpsmParams(
      makeInput({ tenant: makeTenant({ cardEncoderSectors: sectors }) }),
    );
    // The mock encrypt returns `enc(<input>)`, so the signature must be enc(MY_CUSTOM_SECTORS)
    expect(OmnitecEncryptor.encrypt).toHaveBeenCalledWith(sectors);
  });

  it('upkeyList[0].signature matches encrypt(cardEncoderSectors)', () => {
    const sectors = 'TENANT_SECTORS';
    const result = generateCardUpsmParams(
      makeInput({ tenant: makeTenant({ cardEncoderSectors: sectors }) }),
    );
    expect(result.upkeyList[0].signature).toBe(`enc(${sectors})`);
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
