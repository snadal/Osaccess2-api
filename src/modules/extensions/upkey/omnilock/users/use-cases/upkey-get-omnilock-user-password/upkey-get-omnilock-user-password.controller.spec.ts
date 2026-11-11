import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { UpkeyGetOmnilockUserPasswordController } from './upkey-get-omnilock-user-password.controller';

const CONTROLLER_PATH = resolve(
  __dirname,
  'upkey-get-omnilock-user-password.controller.ts',
);

describe('UpkeyGetOmnilockUserPasswordController', () => {
  const useCase = { execute: jest.fn() };
  const controller = new UpkeyGetOmnilockUserPasswordController(useCase as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requires only the Upkey API key and the tenant', () => {
    const source = readFileSync(CONTROLLER_PATH, 'utf8');

    expect(source).toContain('@UpkeyGuestAuth()');
    expect(source).not.toContain('@UpkeyAuth()');
    expect(source).toContain("@Get('extensions/upkey/omnilock/user/password')");
  });

  it('returns the use case result without a user id', async () => {
    const response = {
      data: { password: 'e10adc3949ba59abbe56e057f20f883e' },
    };
    useCase.execute.mockResolvedValue(response);

    await expect(controller.upkeyGetOmnilockUserPassword()).resolves.toBe(
      response,
    );
    expect(useCase.execute).toHaveBeenCalledWith();
  });
});
