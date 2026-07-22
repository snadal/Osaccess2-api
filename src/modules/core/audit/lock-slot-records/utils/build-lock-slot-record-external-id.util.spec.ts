import { buildLockSlotRecordExternalId } from './build-lock-slot-record-external-id.util';

describe('buildLockSlotRecordExternalId', () => {
  it('builds id from lockId, lockDate ms, and recordType', () => {
    expect(
      buildLockSlotRecordExternalId({
        lockId: 8301,
        lockDate: 2000,
        recordType: 7,
      }),
    ).toBe('8301:2000:7');
  });

  it('normalizes Date lockDate to epoch ms', () => {
    expect(
      buildLockSlotRecordExternalId({
        lockId: 1,
        lockDate: new Date(5000),
        recordType: 4,
      }),
    ).toBe('1:5000:4');
  });
});
