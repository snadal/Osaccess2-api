import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockListLockPasswordsUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-lock-passwords/omnilock-list-lock-passwords.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyListOmnilockLockPasswordsDto,
  UpkeyListOmnilockLockPasswordsResponseDto,
} from './upkey-list-omnilock-lock-passwords.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyListOmnilockLockPasswordsUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListLockPasswordsUseCase: OmnilockListLockPasswordsUseCase,
  ) {}

  async execute(
    dto: UpkeyListOmnilockLockPasswordsDto,
  ): Promise<{ data: UpkeyListOmnilockLockPasswordsResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({
        doLogin: true,
      });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockListLockPasswordsUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      ID: dto.lockId,
    });
  }
}
