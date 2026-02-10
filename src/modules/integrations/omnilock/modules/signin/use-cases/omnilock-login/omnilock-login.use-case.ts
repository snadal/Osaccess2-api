import {
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { OMNILOCK_KEYS } from 'src/modules/integrations/omnilock/constants/omnilock-keys.constant';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  OmnilockLoginDto,
  OmnilockLoginResponseDto,
} from './omnilock-login.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockLoginUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
  ) {}
  async execute(
    omnilockLoginDto: OmnilockLoginDto,
  ): Promise<{ data: OmnilockLoginResponseDto }> {
    // Input destructuring

    const { omnilockServiceUrl, clientId, clientSecret, username, password } =
      omnilockLoginDto;

    // Input validation

    if (!username || !password) {
      throw new NotFoundException(
        `Missing required fields: clientId, clientSecret, username, password`,
      );
    }

    let effectiveOmnilockServiceUrl = omnilockServiceUrl;
    if (!effectiveOmnilockServiceUrl) {
      // Retrieve tenant information only when the URL is not provided.
      const tenant = this.request.tenant;
      if (!tenant) {
        throw new Error(
          'Tenant not found on request and omnilockServiceUrl is not provided.',
        );
      }

      // Retrieve Omnilock service URL from tenant.
      effectiveOmnilockServiceUrl = tenant?.omnilockServiceUrl;
    }
    if (!effectiveOmnilockServiceUrl) {
      throw new Error('Omnilock service URL not found.');
    }

    let effectiveClientId = clientId;
    let effectiveClientSecret = clientSecret;
    if (!effectiveClientId || !effectiveClientSecret) {
      const tenant = this.request.tenant;
      // Retrieve Omnilock credentials from the predefined list
      const omnilockCredentials = OMNILOCK_KEYS.find(
        key => key.id === tenant?.omnilockId,
      );

      if (!omnilockCredentials) {
        throw new NotFoundException(
          `Omnilock ID ${tenant?.omnilockId} is not configured.`,
        );
      }
      effectiveClientId = omnilockCredentials.clientId;
      effectiveClientSecret = omnilockCredentials.clientSecret;
    }

    /*
     * This login flow intentionally uses axios directly instead of the shared
     * Omnilock HTTP client to avoid the credential bootstrap cycle. The shared
     * client obtains tokens via this login use case and also injects auth
     * parameters automatically, which is not desired for the token endpoint.
     */
    // Construct the URL.
    const url = `${effectiveOmnilockServiceUrl}/api/signin/token?clientId=${effectiveClientId}&clientSecret=${effectiveClientSecret}&username=${username}&password=${password}`;

    const queryParams = {
      clientId: effectiveClientId,
      clientSecret: effectiveClientSecret,
      username,
      password,
    };
    this.logger.debug(
      'OmnilockLoginUseCase',
      `Sending request to Omnilock with method: GET, url: ${effectiveOmnilockServiceUrl}/api/signin/token, queryParams: ${JSON.stringify(queryParams)}`,
    );

    // Make the request.
    try {
      const response = await axios.get<OmnilockLoginResponseDto>(url);

      // Check for errcode in successful response (can be in data.data or data directly)
      const responseData = response.data as any;
      const errcode = responseData?.data?.errcode ?? responseData?.errcode;

      if (errcode !== undefined && Number(errcode) !== 0) {
        // Create an error object to be processed in catch block
        const error: any = new Error('Omnilock error response');
        error.response = {
          data: responseData?.data || responseData,
        };
        throw error;
      }

      return { data: response.data };
    } catch (error) {
      this.logger.error(
        'OmnilockLoginUseCase',
        `Error response data: ${JSON.stringify(error.response?.data, null, 2)}`,
      );

      const responseData: OmnilockLoginResponseDto = error.response?.data || {};

      // Handle specific error: 401 with INVALID_API_CREDENTIALS code
      if (
        responseData?.error?.statusCode === 401 &&
        responseData?.error?.code === 'INVALID_API_CREDENTIALS'
      ) {
        throw new UnauthorizedException(
          'Omnilock invalid client, please check your clientId and clientSecret. Error code: 401',
        );
      }

      // Handle specific error code 10007 (invalid account)
      if (responseData?.errcode === 10007) {
        throw new UnauthorizedException(
          'Omnilock invalid account, please check your username and password. Error code: 10007',
        );
      }

      // Re-throw if it's already an UnauthorizedException
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      // For any other error, throw a generic error
      throw new Error(
        error.response?.data?.error?.message ||
          error.message ||
          'Unknown error occurred',
      );
    }
  }
}
