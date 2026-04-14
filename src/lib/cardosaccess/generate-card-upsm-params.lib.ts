import { OmnitecEncryptor } from 'src/lib/omnitec/cryptography/omnitec-encryptor.lib';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib';

// ---------------------------------------------------------------------------
// Own error — no framework dependency
// ---------------------------------------------------------------------------

export class CardUpsmParamsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CardUpsmParamsError';
  }
}

// ---------------------------------------------------------------------------
// Own interfaces — no external entity imports
// ---------------------------------------------------------------------------

export interface CardUpsmLockData {
  externalId: string;
  macAddress: string;
  timezoneOffset: number;
  // buildNo / floorNo exist on the lock for confirmation only — do NOT use them
  // for UPSM params; use the building/floor parents instead.
}

export interface CardUpsmBuilding {
  buildNo: number;
}

export interface CardUpsmFloor {
  floorNo: number;
  building: CardUpsmBuilding;
}

export interface CardUpsmSpace {
  floor: CardUpsmFloor;
}

export interface CardUpsmSubSpace {
  space: CardUpsmSpace;
}

export interface CardUpsmLockSlot {
  id: number;
  lock: CardUpsmLockData | null;
  subSpace: CardUpsmSubSpace;
}

export interface CardUpsmTenant {
  omnilockHotelData: string | object;
  cardEncoderSectors: string;
}

export interface GenerateCardUpsmParamsInput {
  lockSlots: CardUpsmLockSlot[];
  tenant: CardUpsmTenant;
  validFrom: Date;
  validTo: Date;
  allowLockOut: boolean;
}

export interface GenerateCardUpsmParamsOutput {
  useACR: string;
  cHotel: null;
  hotelInfo: string;
  upkeySectors: string;
  icKey: string;
  signature: string;
  upkeyList: any[];
}

// ---------------------------------------------------------------------------
// Public function
// ---------------------------------------------------------------------------

/**
 * Pure function — no DI, no request context.
 * Caller is responsible for pre-loading lockSlots (with lock relation) and tenant.
 */
export function generateCardUpsmParams(
  input: GenerateCardUpsmParamsInput,
): GenerateCardUpsmParamsOutput {
  const { lockSlots, tenant, validFrom, validTo, allowLockOut } = input;

  validateInputData(validFrom, validTo, allowLockOut);
  validateTenant(tenant);
  validateLockSlotsData(lockSlots);

  const { hotelInfo, icKey } = generateHotelInfo(tenant);
  const cardEncoderSectors = tenant.cardEncoderSectors;

  const upkeyList = buildUpkeyList(
    lockSlots,
    hotelInfo,
    validTo,
    allowLockOut ? 1 : 0,
    cardEncoderSectors,
  );

  const responseSignature = '1' + hotelInfo + cardEncoderSectors + icKey;

  if (!responseSignature || responseSignature.trim() === '') {
    throw new CardUpsmParamsError('Empty response signature data.');
  }

  let encryptedResponseSignature: string;
  try {
    encryptedResponseSignature = OmnitecEncryptor.encrypt(responseSignature);
    if (
      !encryptedResponseSignature ||
      typeof encryptedResponseSignature !== 'string'
    ) {
      throw new Error('Response signature encryption failed');
    }
  } catch {
    throw new CardUpsmParamsError('Failed to encrypt response signature.');
  }

  const response: GenerateCardUpsmParamsOutput = {
    useACR: '1',
    cHotel: null,
    hotelInfo,
    upkeySectors: cardEncoderSectors,
    icKey,
    signature: encryptedResponseSignature,
    upkeyList,
  };

  if (
    !response.upkeyList ||
    !Array.isArray(response.upkeyList) ||
    response.upkeyList.length === 0
  ) {
    throw new CardUpsmParamsError('Invalid upkeyList in response.');
  }

  if (!response.signature || typeof response.signature !== 'string') {
    throw new CardUpsmParamsError('Invalid signature in response.');
  }

  return response;
}

// ---------------------------------------------------------------------------
// Private helpers
// ---------------------------------------------------------------------------

function validateInputData(
  validFrom: Date,
  validTo: Date,
  allowLockOut: boolean,
): void {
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
  if (!tenant.cardEncoderSectors) {
    throw new CardUpsmParamsError(
      'cardEncoderSectors is not defined in tenant.',
    );
  }
  if (
    typeof tenant.cardEncoderSectors !== 'string' ||
    tenant.cardEncoderSectors.trim() === ''
  ) {
    throw new CardUpsmParamsError(
      'cardEncoderSectors must be a non-empty string.',
    );
  }
}

function validateLockSlotsData(lockSlots: CardUpsmLockSlot[]): void {
  if (!Array.isArray(lockSlots) || lockSlots.length === 0) {
    throw new CardUpsmParamsError('lockSlots must be a non-empty array.');
  }

  const withoutLock = lockSlots.filter(ls => !ls.lock);
  if (withoutLock.length > 0) {
    const ids = withoutLock.map(ls => ls.id).join(', ');
    throw new CardUpsmParamsError(
      `LockSlots [${ids}] have invalid or missing Lock.`,
    );
  }

  const withoutExternalId = lockSlots.filter(ls => !ls.lock?.externalId);
  if (withoutExternalId.length > 0) {
    const ids = withoutExternalId.map(ls => ls.id).join(', ');
    throw new CardUpsmParamsError(
      `LockSlots [${ids}] have Lock but missing externalId.`,
    );
  }

  // buildNo and floorNo must come from the Building/Floor parents, not from the lock.
  const withoutBuilding = lockSlots.filter(
    ls => {
      const buildNo = ls.subSpace?.space?.floor?.building?.buildNo;
      const floorNo = ls.subSpace?.space?.floor?.floorNo;
      return (
        buildNo === null || buildNo === undefined || isNaN(Number(buildNo)) ||
        floorNo === null || floorNo === undefined || isNaN(Number(floorNo))
      );
    },
  );
  if (withoutBuilding.length > 0) {
    const ids = withoutBuilding.map(ls => ls.id).join(', ');
    throw new CardUpsmParamsError(
      `LockSlots [${ids}] are missing valid buildNo (Building) or floorNo (Floor) from their spatial hierarchy.`,
    );
  }

  const withInvalidMac = lockSlots.filter(ls => !ls.lock?.macAddress);
  if (withInvalidMac.length > 0) {
    const ids = withInvalidMac.map(ls => ls.id).join(', ');
    throw new CardUpsmParamsError(
      `LockSlots [${ids}] have invalid macAddress.`,
    );
  }

  const withInvalidTimezone = lockSlots.filter(
    ls =>
      ls.lock?.timezoneOffset === null ||
      ls.lock?.timezoneOffset === undefined ||
      isNaN(Number(ls.lock?.timezoneOffset)),
  );
  if (withInvalidTimezone.length > 0) {
    const ids = withInvalidTimezone.map(ls => ls.id).join(', ');
    throw new CardUpsmParamsError(
      `LockSlots [${ids}] have invalid timezoneOffset.`,
    );
  }
}

function generateHotelInfo(tenant: CardUpsmTenant): {
  hotelInfo: string;
  icKey: string;
} {
  try {
    let hotelData: any;
    if (typeof tenant.omnilockHotelData === 'string') {
      try {
        hotelData = JSON.parse(tenant.omnilockHotelData);
      } catch {
        throw new CardUpsmParamsError(
          'omnilockHotelData is not a valid JSON string.',
        );
      }
    } else if (typeof tenant.omnilockHotelData === 'object') {
      hotelData = tenant.omnilockHotelData;
    } else {
      throw new CardUpsmParamsError(
        'omnilockHotelData must be a valid object or JSON string.',
      );
    }

    ScienerTTLockHotel.newInstanceByHotelData(hotelData);
    const hotelInfo = ScienerTTLockHotel.getHotelInfoFromHotelData(hotelData);
    const rawHotelData =
      typeof tenant.omnilockHotelData === 'string'
        ? tenant.omnilockHotelData
        : JSON.stringify(tenant.omnilockHotelData);
    const icKey = ScienerTTLockHotel.getIcKeyFromHotelData(rawHotelData);

    if (
      !hotelInfo ||
      typeof hotelInfo !== 'string' ||
      hotelInfo.trim() === ''
    ) {
      throw new CardUpsmParamsError(
        'Could not obtain valid hotel information.',
      );
    }
    if (!icKey || typeof icKey !== 'string' || icKey.trim() === '') {
      throw new CardUpsmParamsError('Could not obtain valid icKey.');
    }

    let encryptedIcKey: string;
    try {
      encryptedIcKey = OmnitecEncryptor.encrypt(icKey);
      if (!encryptedIcKey || typeof encryptedIcKey !== 'string') {
        throw new Error('Encryption failed or returned invalid result');
      }
    } catch {
      throw new CardUpsmParamsError('Failed to encrypt icKey.');
    }

    return { hotelInfo: hotelInfo.trim(), icKey: encryptedIcKey };
  } catch (error) {
    if (error instanceof CardUpsmParamsError) {
      throw error;
    }
    throw new CardUpsmParamsError(
      'Could not obtain cardosaccess configuration.',
    );
  }
}

function buildUpkeyList(
  lockSlots: CardUpsmLockSlot[],
  hotelInfo: string,
  validTo: Date,
  allowLockOut: number,
  cardEncoderSectors: string,
): any[] {
  const validToTimestamp = new Date(validTo).getTime();
  if (isNaN(validToTimestamp) || validToTimestamp <= 0) {
    throw new CardUpsmParamsError('Invalid validTo timestamp.');
  }

  try {
    // The upkeySectors signature must match the actual cardEncoderSectors from the tenant.
    const upkeySectorsSignature = OmnitecEncryptor.encrypt(cardEncoderSectors);
    if (!upkeySectorsSignature || typeof upkeySectorsSignature !== 'string') {
      throw new Error('upkeySectors signature encryption failed');
    }

    return [
      {
        upkeySectors: cardEncoderSectors,
        signature: upkeySectorsSignature,
        list: lockSlots.map(lockSlot => {
          const lock = lockSlot.lock;
          // buildNo and floorNo come from the Building/Floor parents — validated upstream.
          const buildNo = lockSlot.subSpace.space.floor.building.buildNo;
          const floorNo = lockSlot.subSpace.space.floor.floorNo;

          const signatureData =
            hotelInfo +
            buildNo +
            floorNo +
            lock.macAddress +
            validToTimestamp +
            allowLockOut.toString() +
            lock.timezoneOffset;

          let encryptedSignature: string;
          try {
            encryptedSignature = OmnitecEncryptor.encrypt(signatureData);
            if (!encryptedSignature || typeof encryptedSignature !== 'string') {
              throw new Error('Signature encryption failed');
            }
          } catch {
            throw new CardUpsmParamsError(
              `Failed to encrypt signature for LockSlot ${lockSlot.id}.`,
            );
          }

          return {
            hotelInfo,
            buildNo,
            floorNo,
            mac: lock.macAddress,
            endDate: validToTimestamp,
            allowLockOut,
            timezoneRawOffset: lock.timezoneOffset,
            signature: encryptedSignature,
          };
        }),
      },
    ];
  } catch (error) {
    if (error instanceof CardUpsmParamsError) {
      throw error;
    }
    throw new CardUpsmParamsError('Failed to build upkey list.');
  }
}
