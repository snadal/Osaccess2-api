import { Injectable, NotFoundException, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockUnlockLockDto,
  OmnilockUnlockLockResponseDto,
} from './omnilock-unlock-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockUnlockLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockUnlockLockDto: OmnilockUnlockLockDto,
  ): Promise<{ data: OmnilockUnlockLockResponseDto }> {
    const { ID, clientId, token } = omnilockUnlockLockDto;
    if (!ID) {
      throw new NotFoundException('Missing required field: ID.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockUnlockLockResponseDto>(
      {
        method: OmnilockHttpMethodEnum.PUT,
        pathUrl: 'lock/unlock',
        body: {
          ID,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
