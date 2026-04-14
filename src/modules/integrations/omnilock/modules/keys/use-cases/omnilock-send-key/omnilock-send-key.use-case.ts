import { Injectable, Scope } from '@nestjs/common';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockSendKeyDto,
  OmnilockSendKeyResponseDto,
} from './omnilock-send-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockSendKeyUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
    private readonly logger: ConsoleLoggerService,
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

    this.logger.debug(
      'OmnilockSendKeyUseCase',
      `Sending key to Omnilock with ID: ${ID}`,
    );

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
