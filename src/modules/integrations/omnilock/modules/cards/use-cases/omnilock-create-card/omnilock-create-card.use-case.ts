import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockCreateCardDto,
  OmnilockCreateCardResponseDto,
} from './omnilock-create-card.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockCreateCardUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockCreateCardDto: OmnilockCreateCardDto,
  ): Promise<{ data: OmnilockCreateCardResponseDto }> {
    const {
      clientId,
      token,
      lockId,
      cardNumber,
      cardName,
      startDate,
      endDate,
      type,
    } = omnilockCreateCardDto;

    const body = {
      lockId,
      cardNumber,
      cardName,
      startDate,
      endDate,
      type,
    };

    return await this.omnilockHttpClientUseCase.execute<OmnilockCreateCardResponseDto>(
      {
        omnilockClientId: clientId,
        accessToken: token,
        method: OmnilockHttpMethodEnum.POST,
        pathUrl: 'card/add',
        body,
      },
    );
  }
}
