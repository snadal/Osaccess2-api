import {
  BadRequestException,
  Injectable,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import { HTTP_LOG_DIRECTION_ENUM } from 'src/modules/core/observability/http-logs/entities/http-log.entity';
import { CreateHttpLogUseCase } from 'src/modules/core/observability/http-logs/use-cases/create-http-log/create-http-log.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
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
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly createHttpLogUseCase: CreateHttpLogUseCase,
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
    const tenant = this.requestContext.tenant;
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
        doLogin: !token, // Login is only required if the token is not provided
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

    const startTime = Date.now();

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
        const rawError: Error & { response?: { data?: unknown } } = new Error(
          'Omnilock error response',
        );
        rawError.response = { data: normalizedResponse };
        throw rawError;
      }

      await this.saveOutboundHttpLog({
        startTime,
        method: method as string,
        url: resolvedUrl,
        statusCode: response.status,
        queryParams: finalQueryParams,
        requestBody: finalBody,
        responseBody: normalizedResponse,
      });

      return { data: normalizedResponse as unknown as TResponse };
    } catch (error) {
      const responseData: OmnilockHttpClientResponseDto = {
        ...(error.response?.data || {}),
      };

      const errorStatusCode = error.response?.status ?? 500;
      const errorMessage =
        responseData?.error?.message ||
        responseData?.errmsg ||
        responseData?.description ||
        error.message ||
        'Unknown error';

      await this.saveOutboundHttpLog({
        startTime,
        method: method as string,
        url: resolvedUrl,
        statusCode: errorStatusCode,
        queryParams: finalQueryParams,
        requestBody: finalBody,
        responseBody: responseData,
        errorMessage,
      });

      this.logger.error(
        'OmnilockHttpClientUseCase',
        `Omnilock error raw response: ${JSON.stringify(responseData)}`,
      );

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

  private async saveOutboundHttpLog(params: {
    startTime: number;
    method: string;
    url: string;
    statusCode: number;
    queryParams?: Record<string, string | number | boolean>;
    requestBody?: unknown;
    responseBody?: unknown;
    errorMessage?: string;
  }): Promise<void> {
    try {
      const responseTime = Date.now() - params.startTime;
      const user = this.requestContext.currentUser;
      await this.createHttpLogUseCase.execute({
        direction: HTTP_LOG_DIRECTION_ENUM.OUTBOUND,
        method: params.method,
        url: params.url,
        statusCode: params.statusCode,
        responseTime,
        queryParams:
          params.queryParams && Object.keys(params.queryParams).length > 0
            ? JSON.stringify(params.queryParams)
            : undefined,
        requestBody:
          params.requestBody !== undefined && params.requestBody !== null
            ? JSON.stringify(params.requestBody)
            : undefined,
        responseBody:
          params.responseBody !== undefined && params.responseBody !== null
            ? JSON.stringify(params.responseBody)
            : undefined,
        errorMessage: params.errorMessage,
        traceId: this.requestContext.traceId,
        userId: (user as any)?.authType === 'apikey' ? undefined : user?.id,
        apiKeyId:
          (user as any)?.authType === 'apikey'
            ? (user as any)?.apiKeyId
            : undefined,
      });
    } catch (e) {
      this.logger.warn(
        'OmnilockHttpClientUseCase',
        `Failed to create outbound http log: ${e?.message ?? e}`,
      );
    }
  }
}
