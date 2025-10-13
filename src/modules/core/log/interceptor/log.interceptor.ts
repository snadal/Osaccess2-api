import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
  Scope,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { PostHttpLogDto } from 'src/modules/core/log/commands/post-http-log/post-http-log.dto';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';

@Injectable({ scope: Scope.REQUEST })
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly postHttpLogUseCase: PostHttpLogUseCase) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();
    const request = context.switchToHttp().getRequest();

    // Skip logging for health check endpoint
    if (request.path === '/api/v1/health') {
      return next.handle();
    }

    return next.handle().pipe(
      tap({
        next: (responseData: any) => {
          // Add requestId to the response before logging
          const requestId =
            request.headers['x-request-id'] || request.requestId || null;

          // If the response is an object, add requestId
          if (responseData && typeof responseData === 'object') {
            responseData.requestId = requestId;
          }

          this.logRequest(context, now, responseData).catch(_error => {
            //console.error('Logging error in interceptor:', error?.message);
          });
        },
      }),
      catchError(error => {
        //console.error('Error in request pipeline:', error?.message);
        throw error;
      }),
    );
  }

  private async logRequest(
    context: ExecutionContext,
    startTime: number,
    responseData: any,
  ): Promise<void> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const { method, url, query, body, params, ip, headers, user, requestId } =
      request;
    const { statusCode, statusMessage } = response;

    const urlWithoutQuery = url.split('?')[0];

    // Logger
    const tenantId = headers['x-tenant-id'] as string;
    const logger = new Logger(tenantId);
    logger.log(`${method} ${urlWithoutQuery} ${statusCode}`);

    // Calculate source,
    // if the request is from the web-client, mobile-app or external-service
    let source: string = null;
    if (headers['x-source-id']) {
      source = headers['x-source-id'] as string;
    }
    if (headers['user-agent']) {
      source = headers['user-agent'] as string;
    }

    const postHttpLogDto: PostHttpLogDto = {
      requestId: requestId,
      direction: 'incoming',
      source: source,
      userId: user?.id ?? null,
      userRole: user?.role ?? null,
      userName: user?.name ?? null,
      userEmail: user?.email ?? null,
      method,
      url: urlWithoutQuery,
      statusCode,
      headers,
      params,
      query,
      body,
      response: responseData,
      ip,
      message: statusCode >= 400 ? statusMessage : null,
      responseTime: `${Date.now() - startTime}ms`,
    };

    //console.log('LoggingInterceptor final with postHttpLogDto:', postHttpLogDto);

    // Create log in background (non-blocking).
    this.postHttpLogUseCase.execute(postHttpLogDto).catch(_error => {
      console.error('Error saving log:', _error.message);
    });
  }
}
