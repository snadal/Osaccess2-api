import { Injectable, NotFoundException } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockInitializeLockDto,
  OmnilockInitializeLockResponseData,
} from './omnilock-initialize-lock.dto';

@Injectable()
export class OmnilockInitializeLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockInitializeLockDto: OmnilockInitializeLockDto,
  ): Promise<{ data: OmnilockInitializeLockResponseData }> {
    const { data, alias, clientId, token } = omnilockInitializeLockDto;
    if (!data) {
      throw new NotFoundException('Missing required field: data.');
    }
    if (!alias) {
      throw new NotFoundException('Missing required field: Alias.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockInitializeLockResponseData>(
      {
        method: OmnilockHttpMethodEnum.POST,
        pathUrl: 'lock/initialize',
        body: {
          data,
          alias,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
