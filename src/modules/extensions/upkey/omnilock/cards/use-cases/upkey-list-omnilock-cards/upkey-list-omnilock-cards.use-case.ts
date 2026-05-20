import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockListCardsUseCase } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-list-cards/omnilock-list-cards.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyListOmnilockCardsDto,
  UpkeyListOmnilockCardsResponseDto,
} from './upkey-list-omnilock-cards.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyListOmnilockCardsUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListCardsUseCase: OmnilockListCardsUseCase,
  ) {}

  async execute(
    dto: UpkeyListOmnilockCardsDto,
  ): Promise<{ data: UpkeyListOmnilockCardsResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({ doLogin: true });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockListCardsUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      ID: dto.lockId,
      firstPage: dto.firstPage,
      itemsPerPage: dto.itemsPerPage,
    });
  }
}
