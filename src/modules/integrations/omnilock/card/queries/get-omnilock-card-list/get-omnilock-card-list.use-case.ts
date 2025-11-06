import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { GetOmnilockCardListDto } from 'src/modules/integrations/omnilock/card/queries/get-omnilock-card-list/get-omnilock-card-list.dto';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

import { GetOmnilockCardListResponseData } from '../../../common/omnilock-build-response';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockCardListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  async execute(
    getOmnilockCardListDto: GetOmnilockCardListDto,
  ): Promise<{ data: GetOmnilockCardListResponseData }> {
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
    let { clientId, token } = getOmnilockCardListDto;
    const { ID, itemsPerPage = 20, firstPage = 1 } = getOmnilockCardListDto;
    if (!clientId || !token) {
      const omnilockCredentials =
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
    const url = `${omnilockServiceUrl}/api/card/list?clientId=${clientId}&token=${token}&ID=${ID}&itemsPerPage=${itemsPerPage}&firstPage=${firstPage}`;

    const query = Object.fromEntries(new URL(url).searchParams.entries());

    const _body = {
      clientId,
      token,
      ID,
      itemsPerPage,
      firstPage,
    };

    try {
      // Send request to Omnilock API
      const response = await axios.get<GetOmnilockCardListResponseData>(url);

      return { data: response.data };
    } catch (error) {
      // Extract error details
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      // Throw appropriate error
      if (statusCode === 401) {
        throw new BadRequestException(
          responseData?.error?.message || 'Unauthorized access.',
        );
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
