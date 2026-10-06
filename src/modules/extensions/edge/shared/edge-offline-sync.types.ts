/** Checkout dates Edge may ask for in one sync. The client sends at most 4. */
export const MAX_EDGE_SYNC_DATES = 8;

export class EdgeOfflineSyncError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EdgeOfflineSyncError';
  }
}

export interface EdgeSyncLockInput {
  id: number;
  externalId: string;
  macAddress: string;
  buildNo: number;
  floorNo: number;
  spaceId: number;
  spaceCode: string;
  spaceName: string | null;
  spaceDescription: string | null;
  spaceType: 'ROOM' | 'COMMON_AREA';
  isPrivate: boolean;
}

export interface EdgeSyncSpaceGroupInput {
  name: string;
  type: 'COMMON_AREA';
  lockMacs: string[];
}

export interface EdgeSyncRoomInput {
  id: number;
  code: string;
  name: string | null;
  type: 'ROOM';
  spaceGroups: EdgeSyncSpaceGroupInput[];
}

export interface EdgeOfflineSyncLockRow {
  mac: string;
  passcode: null;
  /** Present only when useCardOSAccess3GenerateSectorDataV2 is on. */
  startDate?: number;
  endDate: number;
  allowLockOut: 0 | 1;
  signature: string;
  buildNo: number;
  floorNo: number;
}

export interface EdgeOfflineSyncPayload {
  hotelBase: {
    useACR: string;
    cHotel: null;
    hotelInfo: string;
    upkeySectors: string;
    icKey: string;
    signature: string;
    upkeyListSignature: string;
    uidBase: {
      useACR: string;
      hotelInfo: string;
      upkeySectors: string;
      signature: string;
    };
  };
  spaces: EdgeSyncRoomInput[];
  infrastructure: Array<{
    mac: string;
    description: string;
    isCommonArea: boolean;
    spaceCode: string;
    buildNo: number;
    floorNo: number;
  }>;
  tenant: {
    hotelName: string | null;
    timezone: string;
    timezoneRawOffset: number;
  };
  accessByDate: Record<
    string,
    {
      hotelInfo: string;
      locks: EdgeOfflineSyncLockRow[];
    }
  >;
}
