import { Injectable, NotFoundException, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockDeleteLockDto,
  OmnilockDeleteLockResponseDto,
} from './omnilock-delete-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockDeleteLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockDeleteLockDto: OmnilockDeleteLockDto,
  ): Promise<{ data: OmnilockDeleteLockResponseDto }> {
    const { ID, clientId, token } = omnilockDeleteLockDto;
    if (!ID) {
      throw new NotFoundException('Missing required field: ID.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockDeleteLockResponseDto>(
      {
        method: OmnilockHttpMethodEnum.DELETE,
        pathUrl: 'lock/delete',
        body: {
          ID,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
