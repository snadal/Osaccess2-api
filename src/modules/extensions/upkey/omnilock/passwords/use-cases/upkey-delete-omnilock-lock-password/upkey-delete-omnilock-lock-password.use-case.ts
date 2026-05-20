import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockDeletePasswordUseCase } from 'src/modules/integrations/omnilock/modules/passwords/use-cases/omnilock-delete-password/omnilock-delete-password.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyDeleteOmnilockLockPasswordDto,
  UpkeyDeleteOmnilockLockPasswordResponseDto,
} from './upkey-delete-omnilock-lock-password.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyDeleteOmnilockLockPasswordUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockDeletePasswordUseCase: OmnilockDeletePasswordUseCase,
  ) {}

  async execute(
    dto: UpkeyDeleteOmnilockLockPasswordDto,
  ): Promise<{ data: UpkeyDeleteOmnilockLockPasswordResponseDto }> {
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

    return this.omnilockDeletePasswordUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      ID: dto.lockId,
      passID: dto.keyboardPwdId,
      type: dto.type,
    });
  }
}
