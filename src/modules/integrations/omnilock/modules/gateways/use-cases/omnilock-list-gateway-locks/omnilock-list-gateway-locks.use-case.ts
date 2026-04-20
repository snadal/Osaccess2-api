import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockListGatewayLocksDto,
  OmnilockListGatewayLocksResponseDto,
} from './omnilock-list-gateway-locks.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockListGatewayLocksUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListGatewayLocksDto: OmnilockListGatewayLocksDto,
  ): Promise<{ data: OmnilockListGatewayLocksResponseDto }> {
    const {
      clientId,
      token,
      gateway,
      itemsPerPage = 20,
      firstPage = 1,
    } = omnilockListGatewayLocksDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockListGatewayLocksResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'gateway/locks',
        queryParams: {
          gateway,
          itemsPerPage,
          firstPage,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
