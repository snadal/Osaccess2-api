import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockListLocksUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-locks/omnilock-list-locks.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyListOmnilockLocksDto,
  UpkeyListOmnilockLocksResponseDto,
} from './upkey-list-omnilock-locks.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyListOmnilockLocksUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListLocksUseCase: OmnilockListLocksUseCase,
  ) {}

  async execute(
    upkeyListOmnilockLocksDto: UpkeyListOmnilockLocksDto,
  ): Promise<{ data: UpkeyListOmnilockLocksResponseDto }> {
    const { firstPage = 1, itemsPerPage = 20 } = upkeyListOmnilockLocksDto;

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

    return this.omnilockListLocksUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      firstPage,
      itemsPerPage,
    });
  }
}
