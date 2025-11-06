import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { GetOmnilockSigninTokenDto } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.dto';

import { GetOmnilockSigninTokenResponseData } from '../../../common/omnilock-build-response';

@Injectable()
export class GetOmnilockSigninTokenUseCase {
  constructor(@Inject(REQUEST) private readonly request: Request) {}
  async execute(
    getOmnilockSigninTokenDto: GetOmnilockSigninTokenDto,
  ): Promise<GetOmnilockSigninTokenResponseData> {
    // INPUT DESTRUCTURING

    const { omnilockServiceUrl, clientId, clientSecret, username, password } =
      getOmnilockSigninTokenDto;

    // INPUT VALIDATION

    if (!clientId || !clientSecret || !username || !password) {
      throw new NotFoundException(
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

      // Propagate the error.
      if (statusCode === 401) {
        throw new BadRequestException(errorMessage);
      }

      throw error;
    }
  }
}
