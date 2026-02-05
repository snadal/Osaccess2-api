import { Injectable } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';

import {
  OmnilockCreateCardDto,
  OmnilockCreateCardResponseDto,
} from './omnilock-create-card.dto';

@Injectable()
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

    // Construct the request URL
    const pathUrl = '/card/add';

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
        pathUrl,
        body,
      },
    );
  }
}
