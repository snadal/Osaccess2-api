import { Injectable } from '@nestjs/common';
import { OmnilockHttpMethodEnum } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-http-client/omnilock-http-client.use-case';

import {
  OmnilockCreateUserDto,
  OmnilockCreateUserResponseDto,
} from './omnilock-create-user.dto';

@Injectable()
export class OmnilockCreateUserUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
  ) {}

  async execute(
    omnilockCreateUserDto: OmnilockCreateUserDto,
  ): Promise<{ data: OmnilockCreateUserResponseDto }> {
    const { username, password } = omnilockCreateUserDto;
    const { clientId, token } = omnilockCreateUserDto;

    // Construct the request URL
    const pathUrl = '/user/register';

    const body = {
      username,
      password,
    };

    return await this.omnilockHttpClientUseCase.execute<OmnilockCreateUserResponseDto>(
      {
        omnilockClientId: clientId,
        accessToken: token,
        method: OmnilockHttpMethodEnum.POST,
        pathUrl,
        body,
      },
    );
  }
}
