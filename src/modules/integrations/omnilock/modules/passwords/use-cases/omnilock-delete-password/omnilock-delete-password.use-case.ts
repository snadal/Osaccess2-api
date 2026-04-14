import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockDeletePasswordDto,
  OmnilockDeletePasswordResponseDto,
} from './omnilock-delete-password.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockDeletePasswordUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockDeletePasswordDto: OmnilockDeletePasswordDto,
  ): Promise<{ data: OmnilockDeletePasswordResponseDto }> {
    const { clientId, token, ID, passID, type } = omnilockDeletePasswordDto;

    const body = {
      ID,
      passID,
      type,
    };

    return await this.omnilockHttpClientUseCase.execute<OmnilockDeletePasswordResponseDto>(
      {
        omnilockClientId: clientId,
        accessToken: token,
        method: OmnilockHttpMethodEnum.DELETE,
        pathUrl: 'password',
        body,
      },
    );
  }
}
