import { Injectable, Scope } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockCreatePasswordDto,
  OmnilockCreatePasswordResponseDto,
} from './omnilock-create-password.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockCreatePasswordUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockCreatePasswordDto: OmnilockCreatePasswordDto,
  ): Promise<{ data: OmnilockCreatePasswordResponseDto }> {
    const { clientId, token, ID, password, name, startDate, endDate, type } =
      omnilockCreatePasswordDto;

    const body = {
      ID,
      password,
      name,
      startDate,
      endDate,
      type,
    };

    return await this.omnilockHttpClientUseCase.execute<OmnilockCreatePasswordResponseDto>(
      {
        omnilockClientId: clientId,
        accessToken: token,
        method: OmnilockHttpMethodEnum.POST,
        pathUrl: 'password',
        body,
      },
    );
  }
}
