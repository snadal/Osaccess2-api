import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockListGatewaysByLockDto,
  OmnilockListGatewaysByLockResponseDto,
} from './omnilock-list-gateways-by-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockListGatewaysByLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListGatewaysByLockDto: OmnilockListGatewaysByLockDto,
  ): Promise<{ data: OmnilockListGatewaysByLockResponseDto }> {
    const { clientId, token, lockId } = omnilockListGatewaysByLockDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockListGatewaysByLockResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'gateway/listByLock',
        queryParams: {
          ID: lockId,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
