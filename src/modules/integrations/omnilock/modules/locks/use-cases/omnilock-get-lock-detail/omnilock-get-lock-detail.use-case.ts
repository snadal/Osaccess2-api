import { BadRequestException, Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockGetLockDetailDto,
  OmnilockGetLockDetailResponseDto,
} from './omnilock-get-lock-detail.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockGetLockDetailUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockGetLockDetailDto: OmnilockGetLockDetailDto,
  ): Promise<{ data: OmnilockGetLockDetailResponseDto }> {
    const { ID, clientId, token } = omnilockGetLockDetailDto;
    if (!ID) {
      throw new BadRequestException('Missing required field: ID.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockGetLockDetailResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'lock/detail',
        queryParams: {
          ID,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
