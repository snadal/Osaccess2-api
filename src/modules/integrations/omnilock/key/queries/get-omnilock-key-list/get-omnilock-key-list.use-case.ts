import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

import { GetOmnilockKeyListResponseDto } from '../../../common/omnilock-build-response';
import { GetOmnilockKeyListDto } from './get-omnilock-key-list.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockKeyListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  async execute(
    getOmnilockKeyListDto: GetOmnilockKeyListDto,
  ): Promise<{ data: GetOmnilockKeyListResponseDto }> {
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

    // Destructuring DTO fields.
    const {
      itemsPerPage = 20,
      firstPage = 1,
      sdkVersion,
    } = getOmnilockKeyListDto;
    let { clientId, token } = getOmnilockKeyListDto;

    // Auto-login if clientId or token is missing
    if (!clientId || !token) {
      const { data: omnilockCredentials } =
        await this.getOmnilockCredentialsUseCase.execute({ doLogin: true });
      if (omnilockCredentials?.clientId && omnilockCredentials?.access_token) {
        clientId = omnilockCredentials.clientId;
        token = omnilockCredentials.access_token;
      } else {
        throw new BadRequestException(
          'Failed to retrieve Omnilock credentials.',
        );
      }
    }

    // Construct the request URL
    let omnilockUrl = `${omnilockServiceUrl}/api/key/list?clientId=${clientId}&token=${token}&itemsPerPage=${itemsPerPage}&firstPage=${firstPage}&access_token=lock`;

    if (sdkVersion) {
      omnilockUrl += `&sdkVersion=${sdkVersion}`;
    }

    try {
      // Send request to Omnilock API
      const response =
        await axios.get<GetOmnilockKeyListResponseDto>(omnilockUrl);

      return { data: response.data };
    } catch (error) {
      // Extract error details
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      // Throw appropriate error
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
