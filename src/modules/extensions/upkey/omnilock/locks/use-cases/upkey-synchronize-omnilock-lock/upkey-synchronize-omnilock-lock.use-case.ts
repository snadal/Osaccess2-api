import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockSynchronizeLockUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-synchronize-lock/omnilock-synchronize-lock.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeySynchronizeOmnilockLockDto,
  UpkeySynchronizeOmnilockLockResponseDto,
} from './upkey-synchronize-omnilock-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeySynchronizeOmnilockLockUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockSynchronizeLockUseCase: OmnilockSynchronizeLockUseCase,
  ) {}

  async execute(
    dto: UpkeySynchronizeOmnilockLockDto,
  ): Promise<{ data: UpkeySynchronizeOmnilockLockResponseDto }> {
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

    return this.omnilockSynchronizeLockUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      ID: dto.lockId,
      records: dto.records,
    });
  }
}
