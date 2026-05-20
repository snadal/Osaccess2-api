import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockListGatewayLocksUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateway-locks/omnilock-list-gateway-locks.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyListOmnilockGatewayLocksDto,
  UpkeyListOmnilockGatewayLocksResponseDto,
} from './upkey-list-omnilock-gateway-locks.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyListOmnilockGatewayLocksUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListGatewayLocksUseCase: OmnilockListGatewayLocksUseCase,
  ) {}

  async execute(
    dto: UpkeyListOmnilockGatewayLocksDto,
  ): Promise<{ data: UpkeyListOmnilockGatewayLocksResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({ doLogin: true });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockListGatewayLocksUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      gateway: dto.gateway,
      firstPage: dto.firstPage,
      itemsPerPage: dto.itemsPerPage,
    });
  }
}
