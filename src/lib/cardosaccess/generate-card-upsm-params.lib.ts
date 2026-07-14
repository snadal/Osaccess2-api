import { OmnitecEncryptor } from 'src/lib/omnitec/cryptography/omnitec-encryptor.lib';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib';
import { toExternalServiceEpochMs } from 'src/shared/common/utils/tenant-timezone.util';

// ---------------------------------------------------------------------------
// Error
// ---------------------------------------------------------------------------

export class CardUpsmParamsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CardUpsmParamsError';
  }
}

// ---------------------------------------------------------------------------
// Interfaces
// ---------------------------------------------------------------------------

export interface CardUpsmLockSlot {
  id: number;
  lock: {
    externalId: string;
    macAddress: string;
    timezoneOffset: number;
    // buildNo / floorNo are stored on the lock for confirmation only.
    // The authoritative values come from the Building/Floor parents.
    buildNo?: number | null;
    floorNo?: number | null;
  } | null;
  subSpace: {
    space: {
      floor: {
        floorNo: number;
        building: { buildNo: number };
      };
    };
  };
}

export interface CardUpsmBuilding {
  id: number;
  name: string;
  buildNo: number;
  floorIds: number[];
}

export interface CardUpsmFloor {
  id: number;
  name: string;
  floorNo: number;
  buildingId: number;
}

export interface CardUpsmTenant {
  omnilockHotelData: string | object;
  timeZone?: string | null;
}

export interface GenerateCardUpsmParamsInput {
  buildings?: CardUpsmBuilding[];
  floors?: CardUpsmFloor[];
  lockSlots?: CardUpsmLockSlot[];
  tenant: CardUpsmTenant;
  cardEncoderSectors: string;
  validFrom: Date;
  validTo: Date;
  allowLockOut: boolean;
}

// Nota: Validar que si existe building y/o floors, no puede haber lockSlots. (Por Zona/Piso o por Cerradura)
// Validar que si no hay building, floors o lockSlots, error, debe haber alguno de los tres.

export interface GenerateCardUpsmParamsOutput {
  useACR: string;
  cHotel: null;
  hotelInfo: string;
  upkeySectors: string;
  icKey: string;
  signature: string;
  upkeyList: any[];
}

export function isCardUpsmPayloadJson(value: string): boolean {
  try {
    const parsed = JSON.parse(value) as Partial<GenerateCardUpsmParamsOutput>;
    return (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof parsed.icKey === 'string' &&
      parsed.icKey.length > 0 &&
      typeof parsed.hotelInfo === 'string' &&
      parsed.hotelInfo.length > 0 &&
      typeof parsed.signature === 'string' &&
      parsed.signature.length > 0 &&
      typeof parsed.upkeySectors === 'string' &&
      parsed.upkeySectors.length > 0 &&
      Array.isArray(parsed.upkeyList)
    );
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Public function
// ---------------------------------------------------------------------------

/**
 * Pure function — no DI, no request context.
 * Caller is responsible for pre-loading lockSlots (with lock + nested parents) and tenant.
 */
export function generateCardUpsmParams(
  input: GenerateCardUpsmParamsInput,
): GenerateCardUpsmParamsOutput {
  const {
    lockSlots,
    tenant,
    cardEncoderSectors,
    validFrom,
    validTo,
    allowLockOut,
  } = input;

  validateDates(validFrom, validTo);
  validateAllowLockOut(allowLockOut);
  validateTenant(tenant);
  validateCardEncoderSectors(cardEncoderSectors);
  validateLockSlots(lockSlots);

  const { hotelInfo, icKey } = resolveHotelInfo(tenant);

  return {
    useACR: '1',
    cHotel: null,
    hotelInfo,
    upkeySectors: cardEncoderSectors,
    icKey,
    signature: encrypt(
      '1' + hotelInfo + cardEncoderSectors + icKey,
      'response signature',
    ),
    upkeyList: buildUpkeyList(
      lockSlots,
      hotelInfo,
      validTo,
      allowLockOut ? 1 : 0,
      cardEncoderSectors,
      tenant.timeZone,
    ),
  };
}

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------

function validateDates(validFrom: Date, validTo: Date): void {
  if (!validFrom || !validTo) {
    throw new CardUpsmParamsError('validFrom and validTo are required.');
  }
  if (!(validFrom instanceof Date) || !(validTo instanceof Date)) {
    throw new CardUpsmParamsError(
      'validFrom and validTo must be valid Date objects.',
    );
  }
  if (isNaN(validFrom.getTime()) || isNaN(validTo.getTime())) {
    throw new CardUpsmParamsError('validFrom and validTo must be valid dates.');
  }
  if (validFrom >= validTo) {
    throw new CardUpsmParamsError('validFrom must be less than validTo.');
  }
  if (validTo < new Date()) {
    throw new CardUpsmParamsError('validTo cannot be in the past.');
  }
}

function validateAllowLockOut(allowLockOut: boolean): void {
  if (allowLockOut === undefined || allowLockOut === null) {
    throw new CardUpsmParamsError('allowLockOut is required.');
  }
  if (allowLockOut !== true && allowLockOut !== false) {
    throw new CardUpsmParamsError(
      'allowLockOut must be true or false, not 1 or 0.',
    );
  }
}

function validateTenant(tenant: CardUpsmTenant): void {
  if (!tenant) {
    throw new CardUpsmParamsError('Tenant not found.');
  }
  if (!tenant.omnilockHotelData) {
    throw new CardUpsmParamsError(
      'omnilockHotelData is not defined in tenant.',
    );
  }
}

function validateCardEncoderSectors(cardEncoderSectors: string): void {
  if (!cardEncoderSectors || cardEncoderSectors.trim() === '') {
    throw new CardUpsmParamsError(
      'cardEncoderSectors must be a non-empty string.',
    );
  }
}

function validateLockSlots(lockSlots: CardUpsmLockSlot[]): void {
  if (!Array.isArray(lockSlots) || lockSlots.length === 0) {
    throw new CardUpsmParamsError('lockSlots must be a non-empty array.');
  }

  const invalid = lockSlots.filter(ls => {
    if (!ls.lock) {
      return true;
    }
    if (!ls.lock.externalId) {
      return true;
    }
    const buildNo = ls.subSpace?.space?.floor?.building?.buildNo;
    const floorNo = ls.subSpace?.space?.floor?.floorNo;
    if (buildNo === null || buildNo === undefined || isNaN(Number(buildNo))) {
      return true;
    }
    if (floorNo === null || floorNo === undefined || isNaN(Number(floorNo))) {
      return true;
    }
    if (!ls.lock.macAddress) {
      return true;
    }
    if (
      ls.lock.timezoneOffset === null ||
      ls.lock.timezoneOffset === undefined ||
      isNaN(Number(ls.lock.timezoneOffset))
    ) {
      return true;
    }
    return false;
  });

  if (invalid.length > 0) {
    const ids = invalid.map(ls => ls.id).join(', ');
    throw new CardUpsmParamsError(
      `LockSlots [${ids}] have missing or invalid lock data (externalId, buildNo, floorNo, macAddress or timezoneOffset).`,
    );
  }

  // Cross-check: lock.buildNo/floorNo must match the spatial hierarchy when present.
  const mismatched = lockSlots.filter(ls => {
    const parentBuildNo = ls.subSpace?.space?.floor?.building?.buildNo;
    const parentFloorNo = ls.subSpace?.space?.floor?.floorNo;
    return (
      (ls.lock?.buildNo !== null &&
        ls.lock?.buildNo !== undefined &&
        Number(ls.lock.buildNo) !== Number(parentBuildNo)) ||
      (ls.lock?.floorNo !== null &&
        ls.lock?.floorNo !== undefined &&
        Number(ls.lock.floorNo) !== Number(parentFloorNo))
    );
  });

  if (mismatched.length > 0) {
    const details = mismatched
      .map(ls => {
        const parentBuildNo = ls.subSpace?.space?.floor?.building?.buildNo;
        const parentFloorNo = ls.subSpace?.space?.floor?.floorNo;
        return (
          `LockSlot ${ls.id}: lock(buildNo=${ls.lock?.buildNo}, floorNo=${ls.lock?.floorNo})` +
          ` does not match hierarchy(buildNo=${parentBuildNo}, floorNo=${parentFloorNo})`
        );
      })
      .join('; ');
    throw new CardUpsmParamsError(
      `LockSlot buildNo/floorNo mismatch between lock and spatial hierarchy — ${details}`,
    );
  }
}

// ---------------------------------------------------------------------------
// Hotel info
// ---------------------------------------------------------------------------

function resolveHotelInfo(tenant: CardUpsmTenant): {
  hotelInfo: string;
  icKey: string;
} {
  let hotelData: any;
  if (typeof tenant.omnilockHotelData === 'string') {
    try {
      hotelData = JSON.parse(tenant.omnilockHotelData);
    } catch {
      throw new CardUpsmParamsError(
        'omnilockHotelData is not a valid JSON string.',
      );
    }
  } else {
    hotelData = tenant.omnilockHotelData;
  }

  ScienerTTLockHotel.newInstanceByHotelData(hotelData);

  const hotelInfo =
    ScienerTTLockHotel.getHotelInfoFromHotelData(hotelData)?.trim();
  if (!hotelInfo) {
    throw new CardUpsmParamsError('Could not obtain valid hotel information.');
  }

  const rawHotelData =
    typeof tenant.omnilockHotelData === 'string'
      ? tenant.omnilockHotelData
      : JSON.stringify(tenant.omnilockHotelData);

  const icKey = ScienerTTLockHotel.getIcKeyFromHotelData(rawHotelData)?.trim();
  if (!icKey) {
    throw new CardUpsmParamsError('Could not obtain valid icKey.');
  }

  return { hotelInfo, icKey: encrypt(icKey, 'icKey') };
}

// ---------------------------------------------------------------------------
// Upkey list
// ---------------------------------------------------------------------------

function buildUpkeyList(
  lockSlots: CardUpsmLockSlot[],
  hotelInfo: string,
  validTo: Date,
  allowLockOut: 0 | 1,
  cardEncoderSectors: string,
  timeZone?: string | null,
): any[] {
  const endDate = toExternalServiceEpochMs(validTo, timeZone);
  if (endDate === null) {
    throw new CardUpsmParamsError('validTo must be a valid date.');
  }

  return [
    {
      upkeySectors: cardEncoderSectors,
      signature: encrypt(cardEncoderSectors, 'upkeySectors'),
      list: lockSlots.map(({ id, lock, subSpace }) => {
        const buildNo = subSpace.space.floor.building.buildNo;
        const floorNo = subSpace.space.floor.floorNo;

        return {
          hotelInfo,
          buildNo,
          floorNo,
          mac: lock.macAddress,
          endDate,
          allowLockOut,
          timezoneRawOffset: lock.timezoneOffset,
          signature: encrypt(
            hotelInfo +
              buildNo +
              floorNo +
              lock.macAddress +
              endDate +
              allowLockOut +
              lock.timezoneOffset,
            `LockSlot ${id}`,
          ),
        };
      }),
    },
  ];
}

// ---------------------------------------------------------------------------
// Encryption wrapper
// ---------------------------------------------------------------------------

function encrypt(data: string, context: string): string {
  try {
    const result = OmnitecEncryptor.encrypt(data);
    if (!result || typeof result !== 'string') {
      throw new Error('empty result');
    }
    return result;
  } catch {
    throw new CardUpsmParamsError(`Failed to encrypt ${context}.`);
  }
}
