import { Injectable, NotFoundException } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockUnlockLockDto,
  OmnilockUnlockLockResponseData,
} from './omnilock-unlock-lock.dto';

@Injectable()
export class OmnilockUnlockLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockUnlockLockDto: OmnilockUnlockLockDto,
  ): Promise<{ data: OmnilockUnlockLockResponseData }> {
    const { ID, clientId, token } = omnilockUnlockLockDto;
    if (!ID) {
      throw new NotFoundException('Missing required field: ID.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockUnlockLockResponseData>(
      {
        method: OmnilockHttpMethodEnum.PUT,
        pathUrl: 'lock/unlock',
        body: {
          ID,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
