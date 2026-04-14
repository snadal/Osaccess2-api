import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockDeleteCardDto,
  OmnilockDeleteCardResponseDto,
} from './omnilock-delete-card.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockDeleteCardUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockDeleteCardDto: OmnilockDeleteCardDto,
  ): Promise<{ data: OmnilockDeleteCardResponseDto }> {
    const { clientId, token, ID, card, type } = omnilockDeleteCardDto;

    const body = {
      ID,
      card,
      type,
    };

    return await this.omnilockHttpClientUseCase.execute({
      method: OmnilockHttpMethodEnum.DELETE,
      pathUrl: 'card/delete',
      body,
      omnilockClientId: clientId,
      accessToken: token,
    });
  }
}
