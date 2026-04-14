import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockGetKeyDto,
  OmnilockGetKeyResponseDto,
} from './omnilock-get-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockGetKeyUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockGetKeyDto: OmnilockGetKeyDto,
  ): Promise<{ data: OmnilockGetKeyResponseDto }> {
    const { ID, clientId, token } = omnilockGetKeyDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockGetKeyResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'key',
        queryParams: {
          ID,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
