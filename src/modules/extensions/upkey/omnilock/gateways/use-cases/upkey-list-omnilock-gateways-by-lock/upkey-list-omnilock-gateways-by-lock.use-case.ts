import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockListGatewaysByLockUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways-by-lock/omnilock-list-gateways-by-lock.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyListOmnilockGatewaysByLockDto,
  UpkeyListOmnilockGatewaysByLockResponseDto,
} from './upkey-list-omnilock-gateways-by-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyListOmnilockGatewaysByLockUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListGatewaysByLockUseCase: OmnilockListGatewaysByLockUseCase,
  ) {}

  async execute(
    dto: UpkeyListOmnilockGatewaysByLockDto,
  ): Promise<{ data: UpkeyListOmnilockGatewaysByLockResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({ doLogin: true });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockListGatewaysByLockUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      lockId: dto.lockId,
    });
  }
}
