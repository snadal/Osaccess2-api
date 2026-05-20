import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockListGatewaysUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyListOmnilockGatewaysDto,
  UpkeyListOmnilockGatewaysResponseDto,
} from './upkey-list-omnilock-gateways.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyListOmnilockGatewaysUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase,
  ) {}

  async execute(
    dto: UpkeyListOmnilockGatewaysDto,
  ): Promise<{ data: UpkeyListOmnilockGatewaysResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({ doLogin: true });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockListGatewaysUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      firstPage: dto.firstPage,
      itemsPerPage: dto.itemsPerPage,
    });
  }
}
