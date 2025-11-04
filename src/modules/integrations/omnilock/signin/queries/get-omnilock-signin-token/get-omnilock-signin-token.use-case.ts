import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { GetOmnilockSigninTokenDto } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.dto';

import { GetOmnilockSigninTokenResponseData } from '../../../common/omnilock-build-response';

@Injectable()
export class GetOmnilockSigninTokenUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}
  async execute(
    getOmnilockSigninTokenDto: GetOmnilockSigninTokenDto,
  ): Promise<GetOmnilockSigninTokenResponseData> {
    const now = Date.now();

    // Destructure DTO fields.
    const { omnilockServiceUrl, clientId, clientSecret, username, password } =
      getOmnilockSigninTokenDto;

    // Validate the required fields.
    if (!clientId || !clientSecret || !username || !password) {
      throw new Error(
        `Missing required fields: clientId, clientSecret, username, password`,
      );
    }

    // Retrieve tenant information
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new Error('Tenant not found on request.');
    }

    // Retrieve Omnilock service URL from tenant.
    const effectiveOmnilockServiceUrl =
      omnilockServiceUrl || tenant?.omnilockServiceUrl;
    if (!effectiveOmnilockServiceUrl) {
      throw new Error('Omnilock service URL not found on tenant.');
    }

    // Construct the URL.
    const url = `${effectiveOmnilockServiceUrl}/api/signin/token?clientId=${clientId}&clientSecret=${clientSecret}&username=${username}&password=${password}`;

    const queryObject = new URL(url).searchParams;
    const query = {};
    queryObject.forEach((value, key) => {
      query[key] = value;
    });

    // Make the request.
    try {
      // Make the request to Omnilock API.
      const response = await axios.get<GetOmnilockSigninTokenResponseData>(url);

      // Save success log.
      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: response.config.method.toUpperCase(),
        url: url.split('?')[0],
        statusCode: response.status,
        query,
        body: this.request.body,
        response: JSON.stringify(response.data),
        exception: null,
        responseTime: (Date.now() - now).toString() + 'ms',
      });

      // Return the response data.
      return { data: response.data };
    } catch (error) {
      // Extract relevant error information
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || error.message;
      const exceptionMessage = error.response?.statusText || error.message;

      // Determinar el mensaje de error basado en el formato de respuesta

      let errorMessage = exceptionMessage;
      if (responseData?.errmsg) {
        errorMessage = responseData.errmsg;
      } else if (responseData?.error?.message) {
        errorMessage = responseData.error.message;
      }
      // Save error log.
      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'GET',
        url: url.split('?')[0],
        statusCode,
        message: errorMessage,
        query,
        body: this.request.body,
        response: JSON.stringify(responseData),
        exception: exceptionMessage,
        responseTime: (Date.now() - now).toString() + 'ms',
      });

      // Propagate the error.
      if (statusCode === 401) {
        throw new BadRequestException(responseData.error.message);
      }

      throw error;
    }
  }
}
