import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockUploadGatewayDetailDto,
  OmnilockUploadGatewayDetailResponseDto,
} from './omnilock-upload-gateway-detail.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockUploadGatewayDetailUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    dto: OmnilockUploadGatewayDetailDto,
  ): Promise<{ data: OmnilockUploadGatewayDetailResponseDto }> {
    const {
      clientId,
      token,
      gateway,
      modelNum,
      hardwareRevision,
      firmwareRevision,
      networkName,
    } = dto;

    const body = {
      gateway,
      modelNum,
      hardwareRevision,
      firmwareRevision,
      networkName,
    };

    return await this.omnilockHttpClientUseCase.execute<OmnilockUploadGatewayDetailResponseDto>(
      {
        method: OmnilockHttpMethodEnum.POST,
        pathUrl: 'gateway/uploadDetail',
        body,
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
