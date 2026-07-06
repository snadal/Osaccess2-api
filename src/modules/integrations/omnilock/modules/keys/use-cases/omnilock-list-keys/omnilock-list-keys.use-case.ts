import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockListKeysDto,
  OmnilockListKeysResponseDto,
} from './omnilock-list-keys.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockListKeysUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListKeysDto: OmnilockListKeysDto,
  ): Promise<{ data: OmnilockListKeysResponseDto }> {
    const {
      clientId,
      token,
      ID,
      itemsPerPage = 20,
      firstPage = 1,
    } = omnilockListKeysDto;

    return this.omnilockHttpClientUseCase.execute<OmnilockListKeysResponseDto>({
      method: OmnilockHttpMethodEnum.GET,
      pathUrl: 'key/list',
      queryParams: {
        ID,
        itemsPerPage,
        firstPage,
      },
      omnilockClientId: clientId,
      accessToken: token,
    });
  }
}
