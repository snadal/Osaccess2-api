import { UnprocessableEntityException } from '@nestjs/common';

export const KEYCARD_OFFLINE_INCOMPLETE_LOCK_ERROR_CODE =
  'KEYCARD_OFFLINE_INCOMPLETE_LOCK_DATA';

export interface IncompleteLockForKeycardOffline {
  lockSlotId: number;
  lockId: number | null;
  externalId: string | null;
  missingMacAddress: boolean;
  missingTimezoneOffset: boolean;
}

export function throwKeycardOfflineIncompleteLockException(
  incompleteLocks: IncompleteLockForKeycardOffline[],
): never {
  const lockLabels = incompleteLocks
    .map(lock => {
      const idPart =
        lock.lockId !== null && lock.lockId !== undefined
          ? `lockId=${lock.lockId}`
          : 'lockId=null';
      const extPart = lock.externalId
        ? `externalId=${lock.externalId}`
        : 'externalId=null';
      return `LockSlot ${lock.lockSlotId} (${idPart}, ${extPart})`;
    })
    .join('; ');

  throw new UnprocessableEntityException({
    message:
      'KEYCARD_OFFLINE cannot be created because one or more locks in the access policy still lack macAddress or timezoneOffset after Omnilock sync. ' +
      lockLabels,
    extensions: {
      code: KEYCARD_OFFLINE_INCOMPLETE_LOCK_ERROR_CODE,
      incompleteLocks,
    },
  });
}
