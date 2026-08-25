import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CONTROLLER_PATH = resolve(
  __dirname,
  'pull-lock-slot-records-from-omnilock.controller.ts',
);

describe('PullLockSlotRecordsFromOmnilockController', () => {
  it('requires audit.openings.list and exposes async POST pull-from-omnilock', () => {
    const source = readFileSync(CONTROLLER_PATH, 'utf8');

    expect(source).toContain("@RequireRights('audit.openings.list')");
    expect(source).toContain("@Post('lock-slot-records/pull-from-omnilock')");
    expect(source).toContain('HttpStatus.ACCEPTED');
    expect(source).toContain('ApiAcceptedResponse');
  });
});
