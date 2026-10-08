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

/** CardOSAccess encoder limit: combined `list` + `blackList` rows per upkey entry. */
export const CARD_UPSM_MAX_UPKEY_LIST_AND_BLACKLIST_ENTRIES = 40;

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

export interface CardUpsmLockListEntry {
  hotelInfo: string;
  buildNo: number;
  floorNo: number;
  mac: string;
  /**
   * Stay start (device epoch ms). Only present when
   * `useCardOSAccess3GenerateSectorDataV2` is true. CardOSAccess3 treats its
   * presence as firmware V2 and encodes with GenerateSectorData_V2.
   */
  startDate?: number;
  endDate: number;
  allowLockOut: 0 | 1;
  timezoneRawOffset: number;
  signature: string;
}

export interface CardUpsmBlackListInputEntry {
  uid: string;
  /** Source access key / credential validTo for this UID (converted to device epoch in output). */
  validTo: Date;
}

export interface CardUpsmBlackListEntry {
  hotelInfo: string;
  endDate: number;
  uid: string;
  signature: string;
}

export interface CardUpsmUpkeyListEntry {
  upkeySectors: string;
  signature: string;
  list: CardUpsmLockListEntry[];
  blackList?: CardUpsmBlackListEntry[];
}

export interface GenerateCardUpsmParamsInput {
  buildings?: CardUpsmBuilding[];
  floors?: CardUpsmFloor[];
  lockSlots?: CardUpsmLockSlot[];
  /** Hex UIDs to ban, each with the source stay validTo as blackList endDate. */
  blackList?: CardUpsmBlackListInputEntry[];
  /**
   * Card UID(s) being encoded (decimal or hex). Matching entries are removed from
   * blackList so re-encoding the same physical card does not revoke itself.
   */
  excludeBlackListUids?: string[];
  tenant: CardUpsmTenant;
  cardEncoderSectors: string;
  validFrom: Date;
  validTo: Date;
  allowLockOut: boolean;
  /**
   * Same flag as OSAccess 1 `config.useCardOSAccess3GenerateSectorDataV2`.
   * When true, each lock row includes `startDate` (from `validFrom`) before
   * `endDate` and the signature covers it. Default false: no `startDate`.
   */
  useCardOSAccess3GenerateSectorDataV2?: boolean;
  /**
   * Reuse a hotelInfo already produced in this request.
   * getHotelInfo() embeds the current UTC minute, so a second call can sign
   * a different blob. Edge sync must keep one blob for every lock of a date.
   */
  hotelInfo?: string;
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
  upkeyList: CardUpsmUpkeyListEntry[];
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
    blackList,
    excludeBlackListUids,
    tenant,
    cardEncoderSectors,
    validFrom,
    validTo,
    allowLockOut,
    useCardOSAccess3GenerateSectorDataV2,
    hotelInfo: requestedHotelInfo,
  } = input;

  validateDates(validFrom, validTo);
  validateAllowLockOut(allowLockOut);
  validateTenant(tenant);
  validateCardEncoderSectors(cardEncoderSectors);
  validateLockSlots(lockSlots);
  const normalizedBlackList = excludeUidsFromBlackList(
    validateBlackList(blackList),
    excludeBlackListUids,
  );

  assertCardUpsmUpkeyListAndBlackListEntryLimit(
    lockSlots.length,
    normalizedBlackList.length,
  );

  const resolved = resolveHotelInfo(tenant);
  const hotelInfo = requestedHotelInfo?.trim() || resolved.hotelInfo;
  const icKey = resolved.icKey;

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
      validFrom,
      validTo,
      allowLockOut ? 1 : 0,
      cardEncoderSectors,
      tenant.timeZone,
      normalizedBlackList,
      useCardOSAccess3GenerateSectorDataV2 === true,
    ),
  };
}

/**
 * When the same UID appears more than once, keep the entry with the latest validTo
 * (most critical — longest remaining validity on the physical card).
 */
export function mergeBlackListEntriesByUid(
  entries: CardUpsmBlackListInputEntry[],
): CardUpsmBlackListInputEntry[] {
  const byUid = new Map<string, Date>();

  for (const entry of entries) {
    const uid = normalizeHexUid(entry.uid);
    const existing = byUid.get(uid);
    if (!existing || entry.validTo.getTime() > existing.getTime()) {
      byUid.set(uid, entry.validTo);
    }
  }

  return [...byUid.entries()].map(([uid, validTo]) => ({ uid, validTo }));
}

/** Normalizes a card UID (decimal or hex) to uppercase hex for comparisons. */
export function normalizeCardUidToHex(
  rawUid: string | null | undefined,
): string | null {
  const trimmed = rawUid?.trim();
  if (!trimmed) {
    return null;
  }

  if (/^\d+$/.test(trimmed)) {
    try {
      return BigInt(trimmed).toString(16).toUpperCase();
    } catch {
      return null;
    }
  }

  const hexNormalized = trimmed.replace(/[\s\-:]/g, '');
  if (!HEX_UID_PATTERN.test(hexNormalized)) {
    return null;
  }

  return hexNormalized.toUpperCase();
}

/** Returns the blackList row matching the card UID, if any. */
export function findBlackListEntryForCardUid(
  entries: CardUpsmBlackListInputEntry[],
  cardUid: string,
): CardUpsmBlackListInputEntry | null {
  if (!entries.length) {
    return null;
  }

  const normalizedCardUid = normalizeCardUidToHex(cardUid);
  if (!normalizedCardUid) {
    return null;
  }

  return (
    entries.find(entry => normalizeHexUid(entry.uid) === normalizedCardUid) ??
    null
  );
}

/** Removes blackList rows whose UID matches the card being encoded. */
export function excludeUidsFromBlackList(
  entries: CardUpsmBlackListInputEntry[],
  excludeUids?: string[],
): CardUpsmBlackListInputEntry[] {
  if (!excludeUids?.length || entries.length === 0) {
    return entries;
  }

  const excluded = new Set(
    excludeUids
      .map(normalizeCardUidToHex)
      .filter((uid): uid is string => uid !== null && uid !== undefined),
  );

  if (excluded.size === 0) {
    return entries;
  }

  return entries.filter(entry => !excluded.has(normalizeHexUid(entry.uid)));
}

/** Counts blackList rows after normalization and exclude-card filtering. */
export function resolveEffectiveBlackListEntryCount(
  blackList: CardUpsmBlackListInputEntry[] | undefined | null,
  excludeBlackListUids?: string[],
): number {
  if (!blackList?.length) {
    return 0;
  }

  return excludeUidsFromBlackList(
    validateBlackList(blackList),
    excludeBlackListUids,
  ).length;
}

/** Throws when combined upkey `list` + `blackList` rows exceed the CardOSAccess limit. */
export function assertCardUpsmUpkeyListAndBlackListEntryLimit(
  listCount: number,
  blackListCount: number,
): void {
  const total = listCount + blackListCount;
  if (total > CARD_UPSM_MAX_UPKEY_LIST_AND_BLACKLIST_ENTRIES) {
    throw new CardUpsmParamsError(
      `CardUPSM supports at most ${CARD_UPSM_MAX_UPKEY_LIST_AND_BLACKLIST_ENTRIES} combined upkey list and blackList entries (got ${listCount} lock slot(s) + ${blackListCount} blackList UID(s) = ${total}). Reduce lock slots or revoked card UIDs.`,
    );
  }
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

const HEX_UID_PATTERN = /^[0-9A-Fa-f]+$/;

function normalizeHexUid(rawUid: string): string {
  return rawUid
    .trim()
    .replace(/[\s\-:]/g, '')
    .toUpperCase();
}

function validateBlackList(
  blackList?: CardUpsmBlackListInputEntry[],
): CardUpsmBlackListInputEntry[] {
  if (blackList === undefined || blackList === null) {
    return [];
  }

  if (!Array.isArray(blackList)) {
    throw new CardUpsmParamsError('blackList must be an array.');
  }

  if (blackList.length === 0) {
    throw new CardUpsmParamsError(
      'blackList must contain at least one entry when provided.',
    );
  }

  const normalizedEntries: CardUpsmBlackListInputEntry[] = [];

  blackList.forEach((entry, index) => {
    if (!entry || typeof entry.uid !== 'string' || entry.uid.trim() === '') {
      throw new CardUpsmParamsError(
        `blackList[${index}].uid must be a non-empty hex UID string.`,
      );
    }

    const uid = normalizeHexUid(entry.uid);
    if (!HEX_UID_PATTERN.test(uid)) {
      throw new CardUpsmParamsError(
        `blackList[${index}].uid must be a valid hex UID (got "${entry.uid}").`,
      );
    }

    if (!(entry.validTo instanceof Date) || isNaN(entry.validTo.getTime())) {
      throw new CardUpsmParamsError(
        `blackList[${index}].validTo must be a valid Date.`,
      );
    }

    normalizedEntries.push({ uid, validTo: entry.validTo });
  });

  return mergeBlackListEntriesByUid(normalizedEntries);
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
  validFrom: Date,
  validTo: Date,
  allowLockOut: 0 | 1,
  cardEncoderSectors: string,
  timeZone: string | null | undefined,
  blackList: CardUpsmBlackListInputEntry[],
  includeStartDate: boolean,
): CardUpsmUpkeyListEntry[] {
  let listStartDate: number | null = null;
  if (includeStartDate) {
    listStartDate = toExternalServiceEpochMs(validFrom, timeZone);
    if (listStartDate === null) {
      throw new CardUpsmParamsError('validFrom must be a valid date.');
    }
  }

  const listEndDate = toExternalServiceEpochMs(validTo, timeZone);
  if (listEndDate === null) {
    throw new CardUpsmParamsError('validTo must be a valid date.');
  }

  const upkeyEntry: CardUpsmUpkeyListEntry = {
    upkeySectors: cardEncoderSectors,
    signature: encrypt(cardEncoderSectors, 'upkeySectors'),
    list: lockSlots.map(({ id, lock, subSpace }) => {
      const buildNo = subSpace.space.floor.building.buildNo;
      const floorNo = subSpace.space.floor.floorNo;

      // Field order before `signature` is what CardOSAccess concatenates.
      // startDate sits between mac and endDate, and only when the V2 flag is on.
      return {
        hotelInfo,
        buildNo,
        floorNo,
        mac: lock.macAddress,
        ...(listStartDate !== null ? { startDate: listStartDate } : {}),
        endDate: listEndDate,
        allowLockOut,
        timezoneRawOffset: lock.timezoneOffset,
        signature: encrypt(
          hotelInfo +
            buildNo +
            floorNo +
            lock.macAddress +
            (listStartDate !== null ? String(listStartDate) : '') +
            listEndDate +
            allowLockOut +
            lock.timezoneOffset,
          `LockSlot ${id}`,
        ),
      };
    }),
  };

  if (blackList.length > 0) {
    upkeyEntry.blackList = blackList.map(({ uid, validTo: uidValidTo }) => {
      const uidEndDate = toExternalServiceEpochMs(uidValidTo, timeZone);
      if (uidEndDate === null) {
        throw new CardUpsmParamsError(
          `blackList uid ${uid} has an invalid validTo date.`,
        );
      }

      return {
        hotelInfo,
        endDate: uidEndDate,
        uid,
        signature: encrypt(
          hotelInfo + uidEndDate + uid,
          `blackList uid ${uid}`,
        ),
      };
    });
  }

  return [upkeyEntry];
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
