import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CONTROLLER_PATH = resolve(
  __dirname,
  'omnilock-list-lock-history.controller.ts',
);

describe('OmnilockListLockHistoryController', () => {
  it('requires debugTools.omnilock.list', () => {
    const source = readFileSync(CONTROLLER_PATH, 'utf8');

    expect(source).toContain("@RequireRights('debugTools.omnilock.list')");
    expect(source).toContain("@Get('integrations/omnilock/lock/history')");
  });
});
