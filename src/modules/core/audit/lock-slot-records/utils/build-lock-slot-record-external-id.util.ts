/**
 * Stable Omnilock opening id: `{lockId}:{lockDateMs}:{recordType}`.
 * Shared by create (webhook / history sync) for idempotent inserts.
 */
export function buildLockSlotRecordExternalId(params: {
  lockId: number;
  lockDate: Date | number | string;
  recordType: number;
}): string {
  const lockDateMs =
    typeof params.lockDate === 'number'
      ? params.lockDate
      : new Date(params.lockDate).getTime();

  return `${params.lockId}:${lockDateMs}:${params.recordType}`;
}
