import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockDeleteKeyDto,
  OmnilockDeleteKeyResponseDto,
} from './omnilock-delete-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockDeleteKeyUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockDeleteKeyDto: OmnilockDeleteKeyDto,
  ): Promise<{ data: OmnilockDeleteKeyResponseDto }> {
    const { key, clientId, token } = omnilockDeleteKeyDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockDeleteKeyResponseDto>(
      {
        method: OmnilockHttpMethodEnum.DELETE,
        pathUrl: 'key/delete',
        body: {
          key,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
