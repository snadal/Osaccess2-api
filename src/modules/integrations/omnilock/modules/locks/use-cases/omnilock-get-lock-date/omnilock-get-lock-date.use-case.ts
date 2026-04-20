import { Injectable, NotFoundException, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockGetLockDateDto,
  OmnilockGetLockDateResponseDto,
} from './omnilock-get-lock-date.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockGetLockDateUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockGetLockDateDto: OmnilockGetLockDateDto,
  ): Promise<{ data: OmnilockGetLockDateResponseDto }> {
    const { ID, clientId, token } = omnilockGetLockDateDto;
    if (!ID) {
      throw new NotFoundException('Missing required field: ID.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockGetLockDateResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'lock/date',
        queryParams: {
          ID,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
