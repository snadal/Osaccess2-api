import { Injectable, NotFoundException } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockRenameLockDto,
  OmnilockRenameLockResponseData,
} from './omnilock-rename-lock.dto';

@Injectable()
export class OmnilockRenameLockUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockRenameLockDto: OmnilockRenameLockDto,
  ): Promise<{ data: OmnilockRenameLockResponseData }> {
    const { ID, name, clientId, token } = omnilockRenameLockDto;
    if (!ID) {
      throw new NotFoundException('Missing required field: ID.');
    }
    if (!name) {
      throw new NotFoundException('Missing required field: name.');
    }

    return await this.omnilockHttpClientUseCase.execute<OmnilockRenameLockResponseData>(
      {
        method: OmnilockHttpMethodEnum.PUT,
        pathUrl: 'lock/rename',
        body: {
          ID,
          name,
        },
        omnilockClientId: clientId,
        accessToken: token,
      },
    );
  }
}
