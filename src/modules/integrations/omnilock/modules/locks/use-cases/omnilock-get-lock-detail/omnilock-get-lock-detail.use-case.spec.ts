import { BadRequestException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import { OmnilockGetLockDetailUseCase } from './omnilock-get-lock-detail.use-case';

describe('OmnilockGetLockDetailUseCase', () => {
  let useCase: OmnilockGetLockDetailUseCase;
  let httpClient: { execute: jest.Mock };

  beforeEach(async () => {
    httpClient = {
      execute: jest.fn().mockResolvedValue({
        data: { errcode: 0, lockId: 8299659, lockName: 'Remote lock' },
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OmnilockGetLockDetailUseCase,
        { provide: OmnilockHttpClientUseCase, useValue: httpClient },
      ],
    }).compile();

    useCase = await module.resolve(OmnilockGetLockDetailUseCase);
  });

  it('proxies GET lock/detail with the lock ID', async () => {
    const result = await useCase.execute({ ID: 8299659 });

    expect(httpClient.execute).toHaveBeenCalledWith({
      method: OmnilockHttpMethodEnum.GET,
      pathUrl: 'lock/detail',
      queryParams: { ID: 8299659 },
      omnilockClientId: undefined,
      accessToken: undefined,
    });
    expect(result.data.lockId).toBe(8299659);
  });

  it('forwards optional client credentials', async () => {
    await useCase.execute({
      ID: 1,
      clientId: 'client',
      token: 'token',
    });

    expect(httpClient.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        omnilockClientId: 'client',
        accessToken: 'token',
      }),
    );
  });

  it('throws BadRequestException when ID is missing', async () => {
    await expect(useCase.execute({ ID: 0 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(httpClient.execute).not.toHaveBeenCalled();
  });
});
