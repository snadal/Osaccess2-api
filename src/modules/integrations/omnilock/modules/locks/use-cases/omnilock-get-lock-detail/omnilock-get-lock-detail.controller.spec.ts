import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CONTROLLER_PATH = resolve(
  __dirname,
  'omnilock-get-lock-detail.controller.ts',
);

describe('OmnilockGetLockDetailController', () => {
  it('requires debugTools.omnilock.list', () => {
    const source = readFileSync(CONTROLLER_PATH, 'utf8');

    expect(source).toContain("@RequireRights('debugTools.omnilock.list')");
    expect(source).toContain("@Get('integrations/omnilock/lock/detail')");
  });
});
