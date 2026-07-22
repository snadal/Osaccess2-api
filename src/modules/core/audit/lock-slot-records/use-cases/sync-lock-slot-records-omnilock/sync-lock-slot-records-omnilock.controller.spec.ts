import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CONTROLLER_PATH = resolve(
  __dirname,
  'sync-lock-slot-records-omnilock.controller.ts',
);

describe('SyncLockSlotRecordsOmnilockController', () => {
  it('requires audit.openings.list and exposes async POST sync-omnilock', () => {
    const source = readFileSync(CONTROLLER_PATH, 'utf8');

    expect(source).toContain("@RequireRights('audit.openings.list')");
    expect(source).toContain("@Post('lock-slot-records/sync-omnilock')");
    expect(source).toContain('HttpStatus.ACCEPTED');
    expect(source).toContain('ApiAcceptedResponse');
  });
});
