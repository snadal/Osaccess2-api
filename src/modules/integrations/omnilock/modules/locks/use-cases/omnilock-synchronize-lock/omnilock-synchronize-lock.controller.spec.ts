import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CONTROLLER_PATH = resolve(
  __dirname,
  'omnilock-synchronize-lock.controller.ts',
);

describe('OmnilockSynchronizeLockController', () => {
  it('requires debugTools.omnilock.list and exposes PUT lock/synchronize', () => {
    const source = readFileSync(CONTROLLER_PATH, 'utf8');

    expect(source).toContain("@RequireRights('debugTools.omnilock.list')");
    expect(source).toContain("@Put('integrations/omnilock/lock/synchronize')");
  });
});
