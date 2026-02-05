import { BadRequestException, Injectable } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockGetLockDetailDto,
  OmnilockGetLockDetailResponseData,
} from './omnilock-get-lock-detail.dto';

@Injectable()
export class OmnilockGetLockDetailUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockGetLockDetailDto: OmnilockGetLockDetailDto,
  ): Promise<{ data: OmnilockGetLockDetailResponseData }> {
    const { ID, clientId, token } = omnilockGetLockDetailDto;
    if (!ID) {
      throw new BadRequestException('Missing required field: ID.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockGetLockDetailResponseData>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'lock/detail',
        queryParams: {
          ID,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
