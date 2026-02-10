import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { OMNILOCK_ERROR_CODES } from '../../constants/omnilock-error-codes.constant';
import { OmnilockGetCredentialsResponseDto } from '../omnilock-get-credentials/omnilock-get-credentials.dto';
import { OmnilockGetCredentialsUseCase } from '../omnilock-get-credentials/omnilock-get-credentials.use-case';
import {
  OmnilockHttpClientDto,
  OmnilockHttpClientResponseDto,
} from './omnilock-http-client.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockHttpClientUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
  ) {}

  // Executes an HTTP request against the Omnilock API, handling tenant-based authentication and credentials retrieval
  async execute<TResponse = OmnilockHttpClientResponseDto>({
    method,
    pathUrl,
    queryParams,
    body,
    headers,
    omnilockClientId,
    accessToken,
  }: OmnilockHttpClientDto): Promise<{ data: TResponse }> {
    // Get the current tenant from the HTTP request
    const tenant = this.request.tenant;
    if (!tenant) {
      // If there is no tenant found, throw an error
      throw new Error('Tenant not found on request.');
    }

    // Retrieve the Omnilock service base URL from the tenant
    const baseUrl = tenant.omnilockServiceUrl;
    if (!baseUrl) {
      // If the service URL is missing, throw an error
      throw new Error('Omnilock service URL not found on tenant.');
    }

    // Initialize clientId and token, possibly provided via parameters
    let clientId = omnilockClientId;
    let token = accessToken;

    // Attempt to obtain Omnilock credentials, logging in if needed
    let omnilockCredentials: OmnilockGetCredentialsResponseDto;
    try {
      // Get credentials (and login if clientId or token is missing)
      const { data } = await this.omnilockGetCredentialsUseCase.execute({
        doLogin: !clientId || !token,
      });
      omnilockCredentials = data;
    } catch (error) {
      // Log the error and throw a BadRequestException if credentials retrieval fails
      this.logger.error(
        'OmnilockHttpClientUseCase',
        `Failed to retrieve Omnilock credentials. Error: ${JSON.stringify(error)}`,
      );
      throw new BadRequestException('Failed to retrieve Omnilock credentials.');
    }

    // Fill only missing clientId or token from credentials (so caller can pass user token and still use tenant clientId)
    if (!clientId) {
      clientId = omnilockCredentials.omnilockClientId;
    }
    if (!token) {
      token = omnilockCredentials.omnilockMasterAccessToken;
    }

    const normalizedPath = pathUrl.startsWith('/') ? pathUrl : `/${pathUrl}`;
    const apiPath = normalizedPath.startsWith('/api/')
      ? normalizedPath
      : `/api${normalizedPath}`;
    const resolvedUrl = `${baseUrl}${apiPath}`;

    const requestBody =
      body && typeof body === 'object'
        ? { ...body, clientId, token }
        : { clientId, token };
    const requestQueryParams =
      queryParams && typeof queryParams === 'object'
        ? { ...queryParams, clientId, token }
        : { clientId, token };

    const finalBody = method === 'GET' ? body : requestBody;
    const finalQueryParams =
      method === 'GET' ? requestQueryParams : queryParams || requestQueryParams;

    this.logger.debug(
      'OmnilockHttpClientUseCase',
      `Sending request to Omnilock with method: ${method}, url: ${resolvedUrl}, queryParams: ${JSON.stringify(finalQueryParams)}, body: ${JSON.stringify(finalBody)}`,
    );

    try {
      const response = await axios.request<OmnilockHttpClientResponseDto>({
        method: method.toLowerCase() as 'get' | 'post' | 'put' | 'delete',
        url: resolvedUrl,
        params: finalQueryParams,
        data: finalBody,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
          ...headers,
        },
      });

      const normalizedResponse: OmnilockHttpClientResponseDto = {
        ...response.data,
      };
      const data = normalizedResponse;
      const errorCode =
        data?.errcode ?? data?.error?.code ?? data?.error?.statusCode;
      const isErrorCode = errorCode !== undefined && Number(errorCode) !== 0;
      if (data?.error?.message || isErrorCode) {
        this.logger.error(
          'OmnilockHttpClientUseCase',
          `Omnilock error response: ${JSON.stringify(data)}`,
        );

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

      return { data: normalizedResponse as unknown as TResponse };
    } catch (error) {
      const responseData: OmnilockHttpClientResponseDto = {
        ...(error.response?.data || {}),
      };
      const data = responseData;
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

      const statusCode = error.response?.status || 500;
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      if (statusCode === 401) {
        throw new BadRequestException(
          responseData?.error?.message || 'Unauthorized access.',
        );
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
