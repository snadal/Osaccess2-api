import { Injectable, Scope } from '@nestjs/common';
import { OmnilockListCardsResponseDto } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-list-cards/omnilock-list-cards.dto';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';

import { OmnilockListCardsDto } from './omnilock-list-cards.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockListCardsUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListCardsDto: OmnilockListCardsDto,
  ): Promise<{ data: OmnilockListCardsResponseDto }> {
    const { clientId, token } = omnilockListCardsDto;
    const { ID, itemsPerPage = 20, firstPage = 1 } = omnilockListCardsDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockListCardsResponseDto>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'card/list',
        queryParams: {
          ID,
          itemsPerPage,
          firstPage,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
