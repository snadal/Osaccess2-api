import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import {
  GetOmnilockKeyDto,
  GetOmnilockKeyResponseDto,
} from './get-omnilock-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: OmnilockGetCredentialsUseCase,
  ) {}

  async execute(
    getOmnilockKeyDto: GetOmnilockKeyDto,
  ): Promise<{ data: GetOmnilockKeyResponseDto }> {
    // Retrieve tenant information
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new Error('Tenant not found on request.');
    }

    // Retrieve Omnilock service URL from tenant.
    const omnilockServiceUrl = tenant.omnilockServiceUrl;
    if (!omnilockServiceUrl) {
      throw new Error('Omnilock service URL not found on tenant.');
    }

    const { ID } = getOmnilockKeyDto;
    let { clientId, token } = getOmnilockKeyDto;

    if (!ID) {
      throw new BadRequestException('Missing required field: ID.');
    }

    // Auto-login if clientId or token is missing
    if (!clientId || !token) {
      const { data: omnilockCredentials } =
        await this.getOmnilockCredentialsUseCase.execute({ doLogin: true });
      if (
        omnilockCredentials?.omnilockClientId &&
        omnilockCredentials?.omnilockMasterAccessToken
      ) {
        clientId = omnilockCredentials.omnilockClientId;
        token = omnilockCredentials.omnilockMasterAccessToken;
      } else {
        throw new BadRequestException(
          'Failed to retrieve Omnilock credentials.',
        );
      }
    }

    const omnilockUrl = `${omnilockServiceUrl}/api/key?clientId=${clientId}&token=${token}&ID=${ID}`;

    try {
      const response = await axios.get<GetOmnilockKeyResponseDto>(omnilockUrl);

      return { data: response.data };
    } catch (error) {
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      if (statusCode === 401) {
        const errorMessage =
          responseData?.errmsg ||
          responseData?.error?.message ||
          exceptionMessage;
        throw new BadRequestException(errorMessage || 'Unauthorized access.');
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
