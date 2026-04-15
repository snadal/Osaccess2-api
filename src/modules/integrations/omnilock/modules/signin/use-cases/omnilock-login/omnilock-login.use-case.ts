import {
  Injectable,
  NotFoundException,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import axios from 'axios';
import { HTTP_LOG_DIRECTION_ENUM } from 'src/modules/core/observability/http-logs/entities/http-log.entity';
import { CreateHttpLogUseCase } from 'src/modules/core/observability/http-logs/use-cases/create-http-log/create-http-log.use-case';
import { OMNILOCK_KEYS } from 'src/modules/integrations/omnilock/constants/omnilock-keys.constant';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  OmnilockLoginDto,
  OmnilockLoginResponseDto,
} from './omnilock-login.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockLoginUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
    private readonly createHttpLogUseCase: CreateHttpLogUseCase,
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
      const tenant = this.requestContext.tenant;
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
      const tenant = this.requestContext.tenant;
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
    const logUrl = `${effectiveOmnilockServiceUrl}/api/signin/token`;
    this.logger.debug(
      'OmnilockLoginUseCase',
      `Sending request to Omnilock with method: GET, url: ${logUrl}, queryParams: ${JSON.stringify(queryParams)}`,
    );

    const startTime = Date.now();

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

      await this.saveOutboundHttpLog({
        startTime,
        method: 'GET',
        url: logUrl,
        statusCode: response.status,
        queryParams,
        responseBody: response.data,
      });

      return { data: response.data };
    } catch (error) {
      const responseData: OmnilockLoginResponseDto = error.response?.data || {};
      const errorStatusCode = error.response?.status ?? 500;
      const errorMessage =
        responseData?.error?.message ||
        responseData?.errmsg ||
        responseData?.description ||
        error.message ||
        'Unknown error';

      await this.saveOutboundHttpLog({
        startTime,
        method: 'GET',
        url: logUrl,
        statusCode: errorStatusCode,
        queryParams,
        responseBody: responseData,
        errorMessage,
      });

      this.logger.error(
        'OmnilockLoginUseCase',
        `Error response data: ${JSON.stringify(error.response?.data, null, 2)}`,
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

  private async saveOutboundHttpLog(params: {
    startTime: number;
    method: string;
    url: string;
    statusCode: number;
    queryParams?: Record<string, string>;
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
        'OmnilockLoginUseCase',
        `Failed to create outbound http log: ${e?.message ?? e}`,
      );
    }
  }
}
