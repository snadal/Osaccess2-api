import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockListLockPasswordsDto,
  OmnilockListLockPasswordsResponseDto,
} from './omnilock-list-lock-passwords.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockListLockPasswordsUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListLockPasswordsDto: OmnilockListLockPasswordsDto,
  ): Promise<{ data: OmnilockListLockPasswordsResponseDto }> {
    const { clientId, token, ID } = omnilockListLockPasswordsDto;

    return this.omnilockHttpClientUseCase.execute<OmnilockListLockPasswordsResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'lock/passwords',
        queryParams: { ID },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
