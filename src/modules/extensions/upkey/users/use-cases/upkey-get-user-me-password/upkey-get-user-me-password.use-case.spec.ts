import { createHash } from 'node:crypto';

import {
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { UpkeyGetUserMePasswordUseCase } from './upkey-get-user-me-password.use-case';

describe('UpkeyGetUserMePasswordUseCase', () => {
  const getUserUseCase = { execute: jest.fn() };
  const useCase = new UpkeyGetUserMePasswordUseCase(getUserUseCase as any);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws UnauthorizedException when userId is missing', async () => {
    await expect(
      useCase.execute({ userId: undefined as unknown as number }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(getUserUseCase.execute).not.toHaveBeenCalled();
  });

  it('throws UnprocessableEntityException when the user has no Upkey password', async () => {
    getUserUseCase.execute.mockResolvedValue({
      data: { id: 4, omnilockPassword: null },
    });

    await expect(useCase.execute({ userId: 4 })).rejects.toBeInstanceOf(
      UnprocessableEntityException,
    );
  });

  it('returns the MD5 hex of the caller Upkey password', async () => {
    getUserUseCase.execute.mockResolvedValue({
      data: { id: 4, omnilockPassword: '123456', password: 'bcrypt-hash' },
    });

    const result = await useCase.execute({ userId: 4 });

    expect(getUserUseCase.execute).toHaveBeenCalledWith({
      id: 4,
      includeSensitiveFields: true,
    });
    expect(result).toEqual({
      data: {
        password: createHash('md5').update('123456').digest('hex'),
      },
    });
    expect(result.data.password).toBe('e10adc3949ba59abbe56e057f20f883e');
    expect(JSON.stringify(result)).not.toContain('123456');
    expect(JSON.stringify(result)).not.toContain('bcrypt-hash');
  });
});
