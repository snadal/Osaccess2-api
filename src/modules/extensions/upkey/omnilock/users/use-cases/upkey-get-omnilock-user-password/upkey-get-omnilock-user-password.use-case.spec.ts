import { createHash } from 'node:crypto';

import { BadRequestException } from '@nestjs/common';

import { UpkeyGetOmnilockUserPasswordUseCase } from './upkey-get-omnilock-user-password.use-case';

describe('UpkeyGetOmnilockUserPasswordUseCase', () => {
  const getCredentials = { execute: jest.fn() };
  const useCase = new UpkeyGetOmnilockUserPasswordUseCase(
    getCredentials as any,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the MD5 hex of the tenant master password', async () => {
    getCredentials.execute.mockResolvedValue({
      data: { omnilockMasterPassword: '123456' },
    });

    const result = await useCase.execute();

    expect(getCredentials.execute).toHaveBeenCalledWith({});
    expect(result).toEqual({
      data: {
        password: createHash('md5').update('123456').digest('hex'),
      },
    });
    expect(result.data.password).toBe('e10adc3949ba59abbe56e057f20f883e');
    expect(JSON.stringify(result)).not.toContain('123456');
  });

  it('throws BadRequestException when the tenant has no master password', async () => {
    getCredentials.execute.mockResolvedValue({ data: {} });

    await expect(useCase.execute()).rejects.toBeInstanceOf(BadRequestException);
  });
});
