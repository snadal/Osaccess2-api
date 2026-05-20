import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockCreateCardUseCase } from 'src/modules/integrations/omnilock/modules/cards/use-cases/omnilock-create-card/omnilock-create-card.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyCreateOmnilockCardDto,
  UpkeyCreateOmnilockCardResponseDto,
} from './upkey-create-omnilock-card.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyCreateOmnilockCardUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockCreateCardUseCase: OmnilockCreateCardUseCase,
  ) {}

  async execute(
    dto: UpkeyCreateOmnilockCardDto,
  ): Promise<{ data: UpkeyCreateOmnilockCardResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({ doLogin: true });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockCreateCardUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      lockId: dto.lockId,
      cardNumber: dto.cardNumber,
      cardName: dto.cardName,
      startDate: dto.startDate,
      endDate: dto.endDate,
      type: dto.type,
    });
  }
}
