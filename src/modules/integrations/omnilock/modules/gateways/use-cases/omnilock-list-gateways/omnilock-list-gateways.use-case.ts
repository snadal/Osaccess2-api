import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockListGatewaysDto,
  OmnilockListGatewaysResponseDto,
} from './omnilock-list-gateways.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockListGatewaysUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListGatewaysDto: OmnilockListGatewaysDto,
  ): Promise<{ data: OmnilockListGatewaysResponseDto }> {
    const {
      clientId,
      token,
      itemsPerPage = '20',
      firstPage = '1',
    } = omnilockListGatewaysDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockListGatewaysResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'gateway/list',
        queryParams: {
          itemsPerPage,
          firstPage,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
