import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  Scope,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { PostHttpLogUseCase } from '../commands/post-http-log/post-http-log.use-case';
import { PostHttpLogDto } from '../commands/post-http-log/post-http-log.dto';

@Injectable({ scope: Scope.REQUEST })
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly postHttpLogUseCase: PostHttpLogUseCase) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();
    const request = context.switchToHttp().getRequest();

    return next.handle().pipe(
      tap({
        next: async responseData => {
          // Add requestId to the response before logging
          const requestId =
            request.headers['x-request-id'] || request.requestId || null;

          // If the response is an object, add requestId
          if (responseData && typeof responseData === 'object') {
            responseData.requestId = requestId;
          }

          await this.logRequest(context, now, responseData).catch(error => {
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
  ) {
    try {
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
        userId: (user as any)?.id ?? null,
        userRole: (user as any)?.role ?? null,
        userName: (user as any)?.name ?? null,
        userEmail: (user as any)?.email ?? null,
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
      this.postHttpLogUseCase.execute(postHttpLogDto).catch(error => {
        console.error('Error saving log:', error.message);
      });
    } catch (error) {
      throw error;
    }
  }
}
