import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockUserUidDto,
  OmnilockUserUidResponseDto,
} from './omnilock-user-uid.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockUserUidUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockUserUidDto: OmnilockUserUidDto,
  ): Promise<{ data: OmnilockUserUidResponseDto }> {
    const { clientId, clientSecret, token } = omnilockUserUidDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockUserUidResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'user/uid',
        queryParams: {
          clientId,
          clientSecret,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
