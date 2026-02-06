import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { OMNILOCK_ERROR_CODES } from 'src/modules/integrations/omnilock/constants/omnilock-error-codes.constant';

import {
  OmnilockLoginDto,
  OmnilockLoginResponseDto,
} from './omnilock-login.dto';

@Injectable()
export class OmnilockLoginUseCase {
  constructor(@Inject(REQUEST) private readonly request: Request) {}
  async execute(
    omnilockLoginDto: OmnilockLoginDto,
  ): Promise<{ data: OmnilockLoginResponseDto }> {
    // Input destructuring

    const { omnilockServiceUrl, clientId, clientSecret, username, password } =
      omnilockLoginDto;

    // Input validation

    if (!clientId || !clientSecret || !username || !password) {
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

    /*
     * This login flow intentionally uses axios directly instead of the shared
     * Omnilock HTTP client to avoid the credential bootstrap cycle. The shared
     * client obtains tokens via this login use case and also injects auth
     * parameters automatically, which is not desired for the token endpoint.
     */
    // Construct the URL.
    const url = `${effectiveOmnilockServiceUrl}/api/signin/token?clientId=${clientId}&clientSecret=${clientSecret}&username=${username}&password=${password}`;

    // Make the request.
    try {
      const response = await axios.get<OmnilockLoginResponseDto>(url);
      const data = response.data;
      const errorCode =
        data?.errcode ?? data?.error?.code ?? data?.error?.statusCode;
      const isErrorCode = errorCode !== undefined && Number(errorCode) !== 0;
      if (data?.error?.message || isErrorCode) {
        const mappedError =
          errorCode !== undefined
            ? OMNILOCK_ERROR_CODES[String(errorCode)]
            : undefined;
        throw new BadRequestException(
          mappedError?.i18n ||
            data?.error?.message ||
            data?.errmsg ||
            data?.description ||
            'Omnilock error.',
        );
      }

      return { data: response.data };
    } catch (error) {
      const responseData: OmnilockLoginResponseDto = {
        ...(error.response?.data || {}),
      };
      const response = responseData;
      const errorCode =
        response?.errcode ??
        response?.error?.code ??
        response?.error?.statusCode;
      const isErrorCode = errorCode !== undefined && Number(errorCode) !== 0;
      if (response?.error?.message || isErrorCode) {
        const mappedError =
          errorCode !== undefined
            ? OMNILOCK_ERROR_CODES[String(errorCode)]
            : undefined;
        throw new BadRequestException(
          mappedError?.i18n ||
            response?.error?.message ||
            response?.errmsg ||
            response?.description ||
            'Omnilock error.',
        );
      }

      const statusCode = error.response?.status || 500;
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      if (statusCode === 401) {
        throw new BadRequestException(
          response?.error?.message || 'Unauthorized access.',
        );
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
