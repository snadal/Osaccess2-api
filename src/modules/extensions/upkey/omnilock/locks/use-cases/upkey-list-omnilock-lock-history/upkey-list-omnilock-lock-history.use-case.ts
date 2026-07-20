import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockListLockHistoryUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-lock-history/omnilock-list-lock-history.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyListOmnilockLockHistoryDto,
  UpkeyListOmnilockLockHistoryResponseDto,
} from './upkey-list-omnilock-lock-history.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyListOmnilockLockHistoryUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListLockHistoryUseCase: OmnilockListLockHistoryUseCase,
  ) {}

  async execute(
    dto: UpkeyListOmnilockLockHistoryDto,
  ): Promise<{ data: UpkeyListOmnilockLockHistoryResponseDto }> {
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

    return this.omnilockListLockHistoryUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      ID: dto.lockId,
      pageNo: dto.pageNo,
      pageSize: dto.pageSize,
    });
  }
}
