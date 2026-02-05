import { Injectable } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockListLocksDto,
  OmnilockListLocksResponseData,
} from './omnilock-list-locks.dto';

@Injectable()
export class OmnilockListLocksUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockListLocksDto: OmnilockListLocksDto,
  ): Promise<{ data: OmnilockListLocksResponseData }> {
    const {
      clientId,
      token,
      itemsPerPage = '20',
      firstPage = '1',
    } = omnilockListLocksDto;

    return await this.omnilockHttpClientUseCase.execute<OmnilockListLocksResponseData>(
      {
        method: OmnilockHttpMethodEnum.GET,
        pathUrl: 'lock/list',
        queryParams: {
          itemsPerPage,
          firstPage,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
