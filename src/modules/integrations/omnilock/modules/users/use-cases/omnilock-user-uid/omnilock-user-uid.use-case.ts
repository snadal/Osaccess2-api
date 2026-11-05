import { BadRequestException, Injectable, Scope } from '@nestjs/common';

import { OmnilockGetCredentialsUseCase } from '../../../../shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { OmnilockHttpMethodEnum } from '../../../../shared/omnilock-http-client/omnilock-http-client.dto';
import { OmnilockHttpClientUseCase } from '../../../../shared/omnilock-http-client/omnilock-http-client.use-case';
import {
  OmnilockUserUidDto,
  OmnilockUserUidResponseDto,
} from './omnilock-user-uid.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockUserUidUseCase {
  constructor(
    private readonly omnilockHttpClientUseCase: OmnilockHttpClientUseCase,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
  ) {}

  async execute(
    omnilockUserUidDto: OmnilockUserUidDto,
  ): Promise<{ data: OmnilockUserUidResponseDto }> {
    const { clientId, token } = omnilockUserUidDto;
    let { clientSecret } = omnilockUserUidDto;

    if (!clientSecret) {
      const { data: credentials } =
        await this.omnilockGetCredentialsUseCase.execute({});
      clientSecret = credentials.omnilockClientSecret;
    }

    if (!clientSecret) {
      throw new BadRequestException(
        'Omnilock client secret is required to resolve the user uid.',
      );
    }

    return this.omnilockHttpClientUseCase.execute<OmnilockUserUidResponseDto>({
      method: OmnilockHttpMethodEnum.GET,
      pathUrl: 'user/uid',
      queryParams: { clientSecret },
      omnilockClientId: clientId,
      accessToken: token,
    });
  }
}
