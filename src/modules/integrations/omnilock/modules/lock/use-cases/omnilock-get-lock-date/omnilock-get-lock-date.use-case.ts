import { Injectable, NotFoundException } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockGetLockDateDto,
  OmnilockGetLockDateResponseData,
} from './omnilock-get-lock-date.dto';

@Injectable()
export class OmnilockGetLockDateUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockGetLockDateDto: OmnilockGetLockDateDto,
  ): Promise<{ data: OmnilockGetLockDateResponseData }> {
    const { ID, clientId, token } = omnilockGetLockDateDto;
    if (!ID) {
      throw new NotFoundException('Missing required field: ID.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockGetLockDateResponseData>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'lock/date',
        queryParams: {
          ID,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
