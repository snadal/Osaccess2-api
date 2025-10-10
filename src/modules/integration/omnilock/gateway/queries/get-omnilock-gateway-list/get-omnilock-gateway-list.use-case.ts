import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { GetOmnilockCredentialsUseCase } from '../../../manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { PostHttpLogUseCase } from '../../../../../core/log/commands/post-http-log/post-http-log.use-case';
import { GetOmnilockGatewayListDto } from './get-omnilock-gateway-list.dto';
import * as request from 'supertest';
import axios from 'axios';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockGatewayListUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(
    getOmnilockGatewayListDto: GetOmnilockGatewayListDto,
  ): Promise<any> {
    try {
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
      let {
        clientId,
        token,
        itemsPerPage = 20,
        firstPage = 1,
      } = getOmnilockGatewayListDto;

      if (!clientId || !token) {
        const omnilockCredentials =
          await this.getOmnilockCredentialsUseCase.execute({ doLogin: true });

        if (
          omnilockCredentials?.clientId &&
          omnilockCredentials?.access_token
        ) {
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

      const body = {
        clientId,
        token,
        itemsPerPage,
        firstPage,
      };
      console.log(body);
      // ---------

      try {
        // Send request to Omnilock API
        const response = await axios.get(url);

        // Log successful request
        await this.postHttpLogUseCase.execute({
          direction: 'outgoing',
          source: 'omnilock',
          method: response.config.method?.toUpperCase() || 'GET',
          url: url.split('?')[0],
          statusCode: response.status,
          query,
          body: this.request.body,
          response: response.data,
          exception: null,
          responseTime: `${Date.now() - now}ms`,
        });

        return response.data;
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
        if (statusCode == 401) {
          throw new BadRequestException(
            responseData?.error?.message || 'Unauthorized access.',
          );
        }

        throw new BadRequestException(exceptionMessage);
      }
    } catch (error) {
      throw error;
    }

    // --
  }
}
