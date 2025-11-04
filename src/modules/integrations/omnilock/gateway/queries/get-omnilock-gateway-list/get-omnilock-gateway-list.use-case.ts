import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { GetOmnilockGatewayListDto } from 'src/modules/integrations/omnilock/gateway/queries/get-omnilock-gateway-list/get-omnilock-gateway-list.dto';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

import { GetOmnilockGatewayListResponseData } from '../../../common/omnilock-build-response';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockGatewayListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(
    getOmnilockGatewayListDto: GetOmnilockGatewayListDto,
  ): Promise<{ data: GetOmnilockGatewayListResponseData }> {
    const now = Date.now();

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
    let { clientId, token } = getOmnilockGatewayListDto;
    const { itemsPerPage = 20, firstPage = 1 } = getOmnilockGatewayListDto;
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
    const url = `${omnilockServiceUrl}/api/gateway/list?clientId=${clientId}&token=${token}&itemsPerPage=${itemsPerPage}&firstPage=${firstPage}`;

    const query = Object.fromEntries(new URL(url).searchParams.entries());

    const _body = {
      clientId,
      token,
      itemsPerPage,
      firstPage,
    };

    try {
      // Send request to Omnilock API
      const response = await axios.get<GetOmnilockGatewayListResponseData>(url);

      // Log successful request
      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: response.config.method?.toUpperCase() || 'GET',
        url: url.split('?')[0],
        statusCode: response.status,
        query,
        body: this.request.body,
        response: JSON.stringify(response.data),
        exception: null,
        responseTime: `${Date.now() - now}ms`,
      });

      return { data: response.data };
    } catch (error) {
      // Extract error details
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      // Log error details
      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'GET',
        url: url.split('?')[0],
        statusCode,
        message: responseData?.error?.message || exceptionMessage,
        query,
        body: this.request.body,
        response: responseData,
        exception: exceptionMessage,
        responseTime: `${Date.now() - now}ms`,
      });

      // Throw appropriate error
      if (statusCode === 401) {
        throw new BadRequestException(
          responseData?.error?.message || 'Unauthorized access.',
        );
      }

      throw new BadRequestException(exceptionMessage);
    }

    // --
  }
}
