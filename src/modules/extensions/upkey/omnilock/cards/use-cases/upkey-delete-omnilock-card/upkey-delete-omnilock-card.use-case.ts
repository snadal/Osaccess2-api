import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockDeleteCardUseCase } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-delete-card/omnilock-delete-card.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyDeleteOmnilockCardDto,
  UpkeyDeleteOmnilockCardResponseDto,
} from './upkey-delete-omnilock-card.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyDeleteOmnilockCardUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockDeleteCardUseCase: OmnilockDeleteCardUseCase,
  ) {}

  async execute(
    dto: UpkeyDeleteOmnilockCardDto,
  ): Promise<{ data: UpkeyDeleteOmnilockCardResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({ doLogin: true });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockDeleteCardUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      ID: dto.lockId,
      card: dto.card,
      type: dto.type,
    });
  }
}
