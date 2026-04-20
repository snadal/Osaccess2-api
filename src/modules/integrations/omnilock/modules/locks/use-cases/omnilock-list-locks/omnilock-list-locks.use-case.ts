import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockListLocksDto,
  OmnilockListLocksResponseDto,
} from './omnilock-list-locks.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockListLocksUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListLocksDto: OmnilockListLocksDto,
  ): Promise<{ data: OmnilockListLocksResponseDto }> {
    const {
      clientId,
      token,
      itemsPerPage = '20',
      firstPage = '1',
    } = omnilockListLocksDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockListLocksResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'lock/list',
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
