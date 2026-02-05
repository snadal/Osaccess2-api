import { Injectable, NotFoundException } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockTransferLockDto,
  OmnilockTransferLockResponseData,
} from './omnilock-transfer-lock.dto';

@Injectable()
export class OmnilockTransferLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockTransferLockDto: OmnilockTransferLockDto,
  ): Promise<{ data: OmnilockTransferLockResponseData }> {
    const { user, IDs, clientId, token } = omnilockTransferLockDto;
    if (!user) {
      throw new NotFoundException('Missing required field: user.');
    }
    if (!IDs || !Array.isArray(IDs) || IDs.length === 0) {
      throw new NotFoundException(
        'Missing required field: IDs (array of lock IDs).',
      );
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockTransferLockResponseData>(
      {
        method: OmnilockHttpMethodEnum.PUT,
        pathUrl: 'lock/transfer',
        body: {
          user,
          IDs: JSON.stringify(IDs),
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
