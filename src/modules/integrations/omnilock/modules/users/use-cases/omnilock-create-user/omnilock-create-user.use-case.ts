import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockCreateUserDto,
  OmnilockCreateUserResponseDto,
} from './omnilock-create-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockCreateUserUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockCreateUserDto: OmnilockCreateUserDto,
  ): Promise<{ data: OmnilockCreateUserResponseDto }> {
    const { username, password } = omnilockCreateUserDto;
    const { clientId, token } = omnilockCreateUserDto;

    const body = {
      username,
      password,
    };

    return await this.omnilockHttpClientUseCase.execute<OmnilockCreateUserResponseDto>(
      {
        omnilockClientId: clientId,
        accessToken: token,
        method: OmnilockHttpMethodEnum.POST,
        pathUrl: 'user/register',
        body,
      },
    );
  }
}
