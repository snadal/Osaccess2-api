import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CONTROLLER_PATH = resolve(__dirname, 'omnilock-user-uid.controller.ts');

describe('OmnilockUserUidController', () => {
  it('requires debugTools.omnilock.list', () => {
    const source = readFileSync(CONTROLLER_PATH, 'utf8');

    expect(source).toContain("@RequireRights('debugTools.omnilock.list')");
    expect(source).toContain("@Get('integrations/omnilock/user/uid')");
  });
});
