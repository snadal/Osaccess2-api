import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockGetGatewayIsInitializedDto,
  OmnilockGetGatewayIsInitializedResponseDto,
} from './omnilock-get-gateway-is-initialized.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockGetGatewayIsInitializedUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    dto: OmnilockGetGatewayIsInitializedDto,
  ): Promise<{ data: OmnilockGetGatewayIsInitializedResponseDto }> {
    const { clientId, token, MAC } = dto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockGetGatewayIsInitializedResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'gateway/initialized',
        queryParams: { MAC },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
