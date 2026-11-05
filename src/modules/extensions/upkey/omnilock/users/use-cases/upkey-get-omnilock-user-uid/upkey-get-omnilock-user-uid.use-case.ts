import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockUserUidUseCase } from 'src/modules/integrations/omnilock/modules/users/use-cases/omnilock-user-uid/omnilock-user-uid.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import type { UpkeyGetOmnilockUserUidResponseDto } from './upkey-get-omnilock-user-uid.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyGetOmnilockUserUidUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockUserUidUseCase: OmnilockUserUidUseCase,
  ) {}

  async execute(): Promise<{ data: UpkeyGetOmnilockUserUidResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({
        doLogin: true,
      });

    const {
      omnilockClientId,
      omnilockClientSecret,
      omnilockMasterAccessToken,
    } = credentialsResponse.data;

    if (
      !omnilockClientId ||
      !omnilockClientSecret ||
      !omnilockMasterAccessToken
    ) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockUserUidUseCase.execute({
      clientId: omnilockClientId,
      clientSecret: omnilockClientSecret,
      token: omnilockMasterAccessToken,
    });
  }
}
