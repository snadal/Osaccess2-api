import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockSynchronizeLockDto,
  OmnilockSynchronizeLockResponseDto,
} from './omnilock-synchronize-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockSynchronizeLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    dto: OmnilockSynchronizeLockDto,
  ): Promise<{ data: OmnilockSynchronizeLockResponseDto }> {
    const { clientId, token, ID, records } = dto;

    return this.omnilockHttpClientUseCase.execute<OmnilockSynchronizeLockResponseDto>(
      {
        method: OmnilockHttpMethodEnum.PUT,
        pathUrl: 'lock/synchronize',
        body: {
          ID,
          // Omnilock expects a form-urlencoded JSON string for `records`.
          records: JSON.stringify(records),
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
