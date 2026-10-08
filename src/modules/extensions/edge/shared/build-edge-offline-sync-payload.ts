import {
  CARD_UPSM_MAX_UPKEY_LIST_AND_BLACKLIST_ENTRIES,
  type CardUpsmLockSlot,
  CardUpsmParamsError,
  generateCardUpsmParams,
  type GenerateCardUpsmParamsOutput,
} from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { OmnitecEncryptor } from 'src/lib/omnitec/cryptography/omnitec-encryptor.lib';

import {
  edgeCheckoutWindow,
  EdgeCheckoutWindowError,
} from './edge-checkout-window.util';
import {
  EdgeOfflineSyncError,
  type EdgeOfflineSyncPayload,
  type EdgeSyncLockInput,
  type EdgeSyncRoomInput,
  MAX_EDGE_SYNC_DATES,
} from './edge-offline-sync.types';

export interface BuildEdgeOfflineSyncPayloadInput {
  dates: string[];
  timeZone: string;
  timezoneRawOffset: number;
  hotelName: string | null;
  cardEncoderSectors: string;
  omnilockHotelData: string | object;
  /** OSAccess 1 `useCardOSAccess3GenerateSectorDataV2`. Default false. */
  useCardOSAccess3GenerateSectorDataV2?: boolean;
  locks: EdgeSyncLockInput[];
  rooms: EdgeSyncRoomInput[];
}

function uniqueDates(dates: string[]): string[] {
  if (!Array.isArray(dates) || dates.length === 0) {
    throw new EdgeOfflineSyncError(
      'dates must contain at least one YYYY-MM-DD checkout date.',
    );
  }
  if (dates.length > MAX_EDGE_SYNC_DATES) {
    throw new EdgeOfflineSyncError(
      `dates accepts at most ${MAX_EDGE_SYNC_DATES} checkout dates.`,
    );
  }

  const unique: string[] = [];
  for (const date of dates) {
    if (!unique.includes(date)) {
      unique.push(date);
    }
  }
  return unique;
}

function toCardUpsmLockSlot(
  lock: EdgeSyncLockInput,
  timezoneRawOffset: number,
): CardUpsmLockSlot {
  return {
    id: lock.id,
    lock: {
      externalId: lock.externalId,
      macAddress: lock.macAddress,
      timezoneOffset: timezoneRawOffset,
    },
    subSpace: {
      space: {
        floor: {
          floorNo: lock.floorNo,
          building: { buildNo: lock.buildNo },
        },
      },
    },
  };
}

function chunkLocks(locks: EdgeSyncLockInput[]): EdgeSyncLockInput[][] {
  const size = CARD_UPSM_MAX_UPKEY_LIST_AND_BLACKLIST_ENTRIES;
  const chunks: EdgeSyncLockInput[][] = [];
  for (let index = 0; index < locks.length; index += size) {
    chunks.push(locks.slice(index, index + size));
  }
  return chunks;
}

/**
 * Signs locks in batches that share `allowLockOut`. The encoder allows 40
 * list rows and one allowLockOut per call. Every call after the first reuses
 * the same hotelInfo: that blob includes the current UTC minute, and the
 * client pastes one hotelInfo onto every lock of the date.
 *
 * `passcode` stays null. The numeric PIN is handed out by Edge from this
 * payload and comes back on reconciliation; it is not minted here.
 */
export function buildEdgeOfflineSyncPayload(
  input: BuildEdgeOfflineSyncPayloadInput,
  now: Date = new Date(),
): EdgeOfflineSyncPayload {
  const dates = uniqueDates(input.dates);
  if (!input.cardEncoderSectors?.trim()) {
    throw new EdgeOfflineSyncError('cardEncoderSectors is not configured.');
  }
  if (
    input.omnilockHotelData === null ||
    input.omnilockHotelData === undefined ||
    input.omnilockHotelData === ''
  ) {
    throw new EdgeOfflineSyncError('omnilockHotelData is not configured.');
  }
  if (!Number.isFinite(input.timezoneRawOffset)) {
    throw new EdgeOfflineSyncError('timezoneRawOffset is required.');
  }
  if (!input.locks.length) {
    throw new EdgeOfflineSyncError(
      'No operational locks to sign for Edge offline sync.',
    );
  }

  const timeZone = input.timeZone?.trim() || 'UTC';
  const locksByMac = new Map<string, EdgeSyncLockInput>();
  for (const lock of input.locks) {
    if (!locksByMac.has(lock.macAddress)) {
      locksByMac.set(lock.macAddress, lock);
    }
  }
  const locks = [...locksByMac.values()];

  let header: GenerateCardUpsmParamsOutput | null = null;
  let sharedHotelInfo: string | undefined;
  const accessByDate: EdgeOfflineSyncPayload['accessByDate'] = {};
  const signedDates: string[] = [];
  const privateLocks = locks.filter(lock => lock.isPrivate);
  const publicLocks = locks.filter(lock => !lock.isPrivate);

  try {
    for (const date of dates) {
      const window = edgeCheckoutWindow(date, timeZone);
      if (window.validTo < now) {
        continue;
      }

      const signedByMac = new Map<
        string,
        EdgeOfflineSyncPayload['accessByDate'][string]['locks'][number]
      >();
      for (const group of [publicLocks, privateLocks]) {
        if (group.length === 0) {
          continue;
        }
        for (const batch of chunkLocks(group)) {
          const upsm = generateCardUpsmParams({
            lockSlots: batch.map(lock =>
              toCardUpsmLockSlot(lock, input.timezoneRawOffset),
            ),
            tenant: {
              omnilockHotelData: input.omnilockHotelData,
              timeZone,
            },
            cardEncoderSectors: input.cardEncoderSectors,
            validFrom: window.validFrom,
            validTo: window.validTo,
            allowLockOut: !batch[0].isPrivate,
            hotelInfo: sharedHotelInfo,
            useCardOSAccess3GenerateSectorDataV2:
              input.useCardOSAccess3GenerateSectorDataV2 === true,
          });
          header ??= upsm;
          sharedHotelInfo ??= upsm.hotelInfo;
          for (const entry of upsm.upkeyList[0]?.list ?? []) {
            signedByMac.set(entry.mac, {
              mac: entry.mac,
              passcode: null,
              ...(entry.startDate !== undefined
                ? { startDate: entry.startDate }
                : {}),
              endDate: entry.endDate,
              allowLockOut: entry.allowLockOut,
              signature: entry.signature,
              buildNo: entry.buildNo,
              floorNo: entry.floorNo,
            });
          }
        }
      }

      const rows = locks.map(lock => {
        const row = signedByMac.get(lock.macAddress);
        if (!row) {
          throw new EdgeOfflineSyncError(
            `Card UPSM did not return a lock row for ${lock.macAddress}.`,
          );
        }
        return row;
      });

      signedDates.push(date);
      accessByDate[date] = {
        hotelInfo: sharedHotelInfo ?? '',
        locks: rows,
      };
    }
  } catch (error) {
    if (
      error instanceof EdgeOfflineSyncError ||
      error instanceof EdgeCheckoutWindowError ||
      error instanceof CardUpsmParamsError
    ) {
      throw new EdgeOfflineSyncError(error.message);
    }
    throw error;
  }

  if (!header || signedDates.length === 0) {
    throw new EdgeOfflineSyncError(
      'No checkout date is still open. validTo cannot be in the past.',
    );
  }

  const hotelInfo = header.hotelInfo;
  for (const date of dates) {
    if (!accessByDate[date]) {
      accessByDate[date] = { hotelInfo, locks: [] };
    } else {
      accessByDate[date].hotelInfo = hotelInfo;
    }
  }

  const upkeyListSignature = header.upkeyList[0]?.signature;
  if (!upkeyListSignature) {
    throw new EdgeOfflineSyncError(
      'Card UPSM did not return upkeyList signature.',
    );
  }

  return {
    hotelBase: {
      useACR: header.useACR,
      cHotel: null,
      hotelInfo,
      upkeySectors: header.upkeySectors,
      icKey: header.icKey,
      signature: header.signature,
      upkeyListSignature,
      uidBase: {
        useACR: '1',
        hotelInfo,
        upkeySectors: header.upkeySectors,
        signature: OmnitecEncryptor.encrypt(
          '1' + hotelInfo + header.upkeySectors,
        ),
      },
    },
    spaces: input.rooms,
    infrastructure: locks.map(lock => ({
      mac: lock.macAddress,
      description: lock.spaceDescription || lock.spaceName || lock.macAddress,
      isCommonArea: lock.spaceType === 'COMMON_AREA',
      spaceCode: lock.spaceCode,
      buildNo: lock.buildNo,
      floorNo: lock.floorNo,
    })),
    tenant: {
      hotelName: input.hotelName,
      timezone: timeZone,
      timezoneRawOffset: input.timezoneRawOffset,
    },
    accessByDate,
  };
}
