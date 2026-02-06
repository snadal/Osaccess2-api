import { Injectable } from '@nestjs/common';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockSendKeyDto,
  OmnilockSendKeyResponseDto,
} from './omnilock-send-key.dto';

@Injectable()
export class OmnilockSendKeyUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockSendKeyDto: OmnilockSendKeyDto,
  ): Promise<{ data: OmnilockSendKeyResponseDto }> {
    const {
      ID,
      user,
      keyName,
      startDate,
      endDate,
      details,
      remote,
      keyRight,
      keyType,
      weekDays,
      startDay,
      endDay,
      reference,
      clientId,
      token,
    } = omnilockSendKeyDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockSendKeyResponseDto>(
      {
        method: OmnilockHttpMethodEnum.PUT,
        pathUrl: 'key/send',
        body: {
          ID,
          user,
          keyName,
          startDate,
          endDate,
          details,
          remote,
          keyRight,
          keyType,
          weekDays,
          startDay,
          endDay,
          reference,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
