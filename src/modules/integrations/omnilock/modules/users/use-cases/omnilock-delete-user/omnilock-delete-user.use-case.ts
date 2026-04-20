import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockDeleteUserDto,
  OmnilockDeleteUserResponseDto,
} from './omnilock-delete-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockDeleteUserUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockDeleteUserDto: OmnilockDeleteUserDto,
  ): Promise<{ data: OmnilockDeleteUserResponseDto }> {
    const { username } = omnilockDeleteUserDto;
    const { clientId, clientSecret, token } = omnilockDeleteUserDto;

    const body = {
      username,
      clientId,
      clientSecret,
    };

    return await this.omnilockHttpClientUseCase.execute<OmnilockDeleteUserResponseDto>(
      {
        omnilockClientId: clientId,
        accessToken: token,
        method: OmnilockHttpMethodEnum.DELETE,
        pathUrl: 'user/delete',
        body,
      },
    );
  }
}
