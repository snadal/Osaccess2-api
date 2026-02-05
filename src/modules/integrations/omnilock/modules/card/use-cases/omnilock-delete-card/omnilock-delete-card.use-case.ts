import { Injectable } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';
import { OmnilockDeleteCardDto } from './omnilock-delete-card.dto';

@Injectable()
export class OmnilockDeleteCardUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(omnilockDeleteCardDto: OmnilockDeleteCardDto) {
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
