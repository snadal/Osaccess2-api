import { BadRequestException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { OmnilockGetCredentialsUseCase } from '../../../../shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import { OmnilockUserUidUseCase } from './omnilock-user-uid.use-case';

describe('OmnilockUserUidUseCase', () => {
  let useCase: OmnilockUserUidUseCase;
  let httpClient: { execute: jest.Mock };
  let getCredentials: { execute: jest.Mock };

  beforeEach(async () => {
    httpClient = {
      execute: jest.fn().mockResolvedValue({
        data: { uid: 15175773 },
      }),
    };
    getCredentials = {
      execute: jest.fn().mockResolvedValue({
        data: { omnilockClientSecret: 'secret-from-tenant' },
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OmnilockUserUidUseCase,
        { provide: OmnilockHttpClientUseCase, useValue: httpClient },
        { provide: OmnilockGetCredentialsUseCase, useValue: getCredentials },
      ],
    }).compile();

    useCase = await module.resolve(OmnilockUserUidUseCase);
  });

  it('proxies GET user/uid with clientId, clientSecret and token', async () => {
    const result = await useCase.execute({
      clientId: 'client',
      clientSecret: 'secret',
      token: 'token',
    });

    expect(getCredentials.execute).not.toHaveBeenCalled();
    expect(httpClient.execute).toHaveBeenCalledWith({
      method: OmnilockHttpMethodEnum.GET,
      pathUrl: 'user/uid',
      queryParams: { clientSecret: 'secret' },
      omnilockClientId: 'client',
      accessToken: 'token',
    });
    expect(result.data.uid).toBe(15175773);
  });

  it('loads clientSecret from tenant credentials when omitted', async () => {
    await useCase.execute({});

    expect(getCredentials.execute).toHaveBeenCalledWith({});
    expect(httpClient.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        queryParams: { clientSecret: 'secret-from-tenant' },
      }),
    );
  });

  it('throws BadRequestException when client secret cannot be resolved', async () => {
    getCredentials.execute.mockResolvedValue({ data: {} });

    await expect(useCase.execute({})).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(httpClient.execute).not.toHaveBeenCalled();
  });
});
