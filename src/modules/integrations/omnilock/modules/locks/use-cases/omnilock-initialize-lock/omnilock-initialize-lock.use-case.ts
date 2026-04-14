import { Injectable, NotFoundException, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockInitializeLockDto,
  OmnilockInitializeLockResponseDto,
} from './omnilock-initialize-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockInitializeLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockInitializeLockDto: OmnilockInitializeLockDto,
  ): Promise<{ data: OmnilockInitializeLockResponseDto }> {
    const { data, alias, clientId, token } = omnilockInitializeLockDto;
    if (!data) {
      throw new NotFoundException('Missing required field: data.');
    }
    if (!alias) {
      throw new NotFoundException('Missing required field: Alias.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockInitializeLockResponseDto>(
      {
        method: OmnilockHttpMethodEnum.POST,
        pathUrl: 'lock/initialize',
        body: {
          data,
          alias,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
