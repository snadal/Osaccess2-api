import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';

import { OMNILOCK_ERROR_CODES } from '../../constants/omnilock-error-codes.constant';
import {
  OmnilockHttpClientDto,
  OmnilockHttpClientResponseDto,
} from './omnilock-http-client.dto';
import { OmnilockGetCredentialsUseCase } from '../omnilock-get-credentials/omnilock-get-credentials.use-case';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockHttpClientUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: OmnilockGetCredentialsUseCase,
  ) {}

  async execute<TResponse = OmnilockHttpClientResponseDto>({
    method,
    pathUrl,
    queryParams,
    body,
    headers,
    omnilockClientId,
    accessToken,
  }: OmnilockHttpClientDto): Promise<{ data: TResponse }> {
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new Error('Tenant not found on request.');
    }

    const baseUrl = tenant.omnilockServiceUrl;
    if (!baseUrl) {
      throw new Error('Omnilock service URL not found on tenant.');
    }

    let clientId = omnilockClientId;
    let token = accessToken;
    const { data: omnilockCredentials } =
      await this.getOmnilockCredentialsUseCase.execute({
        doLogin: !clientId || !token,
      });
    if (
      !clientId ||
      !token ||
      !omnilockCredentials?.omnilockClientId ||
      !omnilockCredentials?.omnilockMasterAccessToken
    ) {
      throw new BadRequestException('Failed to retrieve Omnilock credentials.');
    }

    if (!clientId || !token) {
      clientId = omnilockCredentials.omnilockClientId;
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
