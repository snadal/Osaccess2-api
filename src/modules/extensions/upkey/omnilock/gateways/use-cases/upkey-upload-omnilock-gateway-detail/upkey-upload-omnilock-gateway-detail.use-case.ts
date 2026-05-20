import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockUploadGatewayDetailUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-upload-gateway-detail/omnilock-upload-gateway-detail.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  UpkeyUploadOmnilockGatewayDetailDto,
  UpkeyUploadOmnilockGatewayDetailResponseDto,
} from './upkey-upload-omnilock-gateway-detail.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyUploadOmnilockGatewayDetailUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockUploadGatewayDetailUseCase: OmnilockUploadGatewayDetailUseCase,
  ) {}

  async execute(
    dto: UpkeyUploadOmnilockGatewayDetailDto,
  ): Promise<{ data: UpkeyUploadOmnilockGatewayDetailResponseDto }> {
    const credentialsResponse =
      await this.omnilockGetCredentialsUseCase.execute({ doLogin: true });

    const { omnilockClientId, omnilockMasterAccessToken } =
      credentialsResponse.data;

    if (!omnilockClientId || !omnilockMasterAccessToken) {
      throw new BadRequestException(
        'Omnilock credentials are incomplete after login.',
      );
    }

    return this.omnilockUploadGatewayDetailUseCase.execute({
      clientId: omnilockClientId,
      token: omnilockMasterAccessToken,
      gateway: dto.gateway,
      modelNum: dto.modelNum,
      hardwareRevision: dto.hardwareRevision,
      firmwareRevision: dto.firmwareRevision,
      networkName: dto.networkName,
    });
  }
}
