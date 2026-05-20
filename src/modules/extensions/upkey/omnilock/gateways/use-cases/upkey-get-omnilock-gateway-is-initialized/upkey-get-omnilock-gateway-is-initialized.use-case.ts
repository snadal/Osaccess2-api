import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockGetGatewayIsInitializedUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-get-gateway-is-initialized/omnilock-get-gateway-is-initialized.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyGetOmnilockGatewayIsInitializedDto,
  UpkeyGetOmnilockGatewayIsInitializedResponseDto,
} from './upkey-get-omnilock-gateway-is-initialized.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyGetOmnilockGatewayIsInitializedUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockGetGatewayIsInitializedUseCase: OmnilockGetGatewayIsInitializedUseCase,
  ) {}

  async execute(
    dto: UpkeyGetOmnilockGatewayIsInitializedDto,
  ): Promise<{ data: UpkeyGetOmnilockGatewayIsInitializedResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({ doLogin: true });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockGetGatewayIsInitializedUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      MAC: dto.MAC,
    });
  }
}
