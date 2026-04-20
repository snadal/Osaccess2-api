import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  Scope,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { API_VERSION } from 'src/config';
import { HTTP_LOG_DIRECTION_ENUM } from 'src/modules/core/observability/http-logs/entities/http-log.entity';
import { CreateHttpLogDto } from 'src/modules/core/observability/http-logs/use-cases/create-http-log/create-http-log.dto';
import { CreateHttpLogUseCase } from 'src/modules/core/observability/http-logs/use-cases/create-http-log/create-http-log.use-case';
import { SKIP_TENANT_VALIDATION_KEY } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

/**
 * Unified HTTP Response Interceptor
 *
 * Combines the functionality of both HttpLoggingInterceptor and TraceIdInterceptor:
 * - Logs successful HTTP requests with complete request/response data
 * - Measures response time for performance monitoring
 * - Captures user context (JWT/API AccessKey) for audit trails
 * - Adds traceId and metadata to successful responses
 * - Provides trace correlation for distributed logging
 * - Complements exception filter for complete request coverage
 */
@Injectable({ scope: Scope.REQUEST })
export class HttpResponseInterceptor implements NestInterceptor {
  constructor(
    private readonly createHttpLogUseCase: CreateHttpLogUseCase,
    private readonly logger: ConsoleLoggerService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const startTime = Date.now();

    // Skip DB logging for endpoints that have no tenant context
    const skipTenantValidation = this.reflector.getAllAndOverride<boolean>(
      SKIP_TENANT_VALIDATION_KEY,
      [context.getHandler(), context.getClass()],
    );

    return next.handle().pipe(
      tap(data => {
        if (skipTenantValidation) {
          return;
        }

        // Execute logging asynchronously — a logging failure must never break the response
        this.logSuccessfulRequest(request, response, data, startTime).catch(
          error => {
            this.logger.error(
              'HttpResponseInterceptor',
              `Failed to persist HTTP log: ${error?.message ?? error}`,
              error?.stack,
            );
          },
        );
      }),
      map(data => {
        // Add traceId and metadata to successful responses
        return this.enrichResponseWithMetadata(data, request);
      }),
    );
  }

  /**
   * Enriches response with traceId and metadata
   * Ensures traceability consistency across all API responses
   */
  private enrichResponseWithMetadata(data: any, request: Request): any {
    const traceId = (request as any).traceId;

    // Arrays must be wrapped in { data } so spread does not turn them into { "0", "1", ... }
    if (Array.isArray(data)) {
      return this.enrichResponseWithMetadata({ data }, request);
    }

    if (data && typeof data === 'object') {
      // Check if response already has meta (from LIST endpoints)
      const hasMeta = data.meta && typeof data.meta === 'object';

      return {
        ...data,
        // Add basic metadata if not present (for GET individual endpoints)
        ...(hasMeta
          ? {}
          : {
              meta: {
                timestamp: new Date().toISOString(),
                version: API_VERSION,
              },
            }),
        traceId,
      };
    }
    return data;
  }

  /**
   * Logs successful HTTP request with complete context
   * Extracts all necessary information for audit and monitoring purposes
   */
  private async logSuccessfulRequest(
    request: Request,
    response: Response,
    responseData: any,
    startTime: number,
  ): Promise<void> {
    const { method, url, ip, headers, body, user, query } = request;

    const requestTraceId = (request as any).traceId;
    const urlWithoutQuery = url.split('?')[0];
    const statusCode = response.statusCode;
    const responseTime = Date.now() - startTime;

    let responseBodyStr: string | undefined = undefined;
    if (responseData) {
      // Truncate list responses to avoid storing massive payloads
      if (
        responseData.data &&
        Array.isArray(responseData.data) &&
        responseData.data.length > 0
      ) {
        const truncatedData = {
          ...responseData,
          data: responseData.data.map((item: any) =>
            item?.id !== undefined ? { id: item.id } : { _truncated: true },
          ),
          _truncated: true,
        };
        responseBodyStr = JSON.stringify(truncatedData);
      } else {
        responseBodyStr = JSON.stringify(responseData);
      }
    }

    const httpLogDto: CreateHttpLogDto = {
      direction: HTTP_LOG_DIRECTION_ENUM.INBOUND,
      method,
      url: urlWithoutQuery,
      statusCode,
      responseTime,
      userAgent: headers['user-agent'] || undefined,
      ipAddress: ip,
      requestBody: body ? JSON.stringify(body) : undefined,
      responseBody: responseBodyStr,
      queryParams:
        query && Object.keys(query).length > 0
          ? JSON.stringify(query)
          : undefined,
      errorMessage: undefined, // Successful requests have no errors
      userId: this.extractUserId(user),
      apiKeyId: this.extractApiKeyId(user),
      traceId: requestTraceId,
    };

    await this.createHttpLogUseCase.execute(httpLogDto);
  }

  /**
   * Extracts user ID from authenticated user context
   * Handles both JWT and API AccessKey authentication types
   */
  private extractUserId(user: any): number | undefined {
    if (!user) {
      return undefined;
    }
    return user.authType === 'apiaccess-key' ? undefined : user.id || undefined;
  }

  /**
   * Extracts API AccessKey ID from authenticated user context
   * Only applicable for API AccessKey authentication
   */
  private extractApiKeyId(user: any): number | undefined {
    if (!user) {
      return undefined;
    }
    return user.authType === 'apiaccess-key'
      ? user.apiKeyId || undefined
      : undefined;
  }
}
