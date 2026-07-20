import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockListLockHistoryDto,
  OmnilockListLockHistoryResponseDto,
} from './omnilock-list-lock-history.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockListLockHistoryUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListLockHistoryDto: OmnilockListLockHistoryDto,
  ): Promise<{ data: OmnilockListLockHistoryResponseDto }> {
    const { clientId, token, ID, pageNo, pageSize } =
      omnilockListLockHistoryDto;

    const queryParams: Record<string, number> = { ID };
    if (pageNo !== undefined) {
      queryParams.pageNo = pageNo;
    }
    if (pageSize !== undefined) {
      queryParams.pageSize = pageSize;
    }

    return this.omnilockHttpClientUseCase.execute<OmnilockListLockHistoryResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'lock/history',
        queryParams,
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
